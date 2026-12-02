import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { eventTypeError, type EventTypeFields } from "./lib/eventType";
import { FREE_EVENT_TYPE_LIMIT, getPlan } from "./lib/plan";
import { slugError } from "./lib/slug";
import { question } from "./schema";

const fields = {
  title: v.string(),
  slug: v.string(),
  description: v.optional(v.string()),
  durationMinutes: v.number(),
  location: v.optional(v.string()),
  color: v.string(),
  questions: v.optional(v.array(question)),
};

async function ownEventTypes(ctx: QueryCtx, userId: Id<"users">) {
  const all = await ctx.db
    .query("eventTypes")
    .withIndex("by_user_slug", (q) => q.eq("userId", userId))
    .collect();
  return all.filter((e) => !e.deletedAt).sort((a, b) => a._creationTime - b._creationTime);
}

/** The signed-in user's event types, plus their plan and whether they can add another. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const items = await ownEventTypes(ctx, user._id);
    const plan = await getPlan(ctx, user);
    return { items, plan, canCreate: plan === "pro" || items.length < FREE_EVENT_TYPE_LIMIT };
  },
});

// Takes a plain string so a mistyped URL shows "not found" instead of throwing.
export const get = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const id = ctx.db.normalizeId("eventTypes", args.id);
    const eventType = id && (await ctx.db.get(id));
    if (!eventType || eventType.userId !== user._id || eventType.deletedAt) return null;
    return { eventType, plan: await getPlan(ctx, user) };
  },
});

export const create = mutation({
  args: fields,
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const plan = await getPlan(ctx, user);
    const data = clean(args);
    if (plan === "free") data.questions = undefined; // Pro feature
    await validate(ctx, user._id, data);

    if (plan === "free" && (await ownEventTypes(ctx, user._id)).length >= FREE_EVENT_TYPE_LIMIT) {
      throw new ConvexError(`The Free plan includes ${FREE_EVENT_TYPE_LIMIT} event type. Upgrade to Pro for more.`);
    }
    return await ctx.db.insert("eventTypes", { ...data, userId: user._id, isActive: true });
  },
});

export const update = mutation({
  args: { id: v.id("eventTypes"), ...fields },
  handler: async (ctx, { id, ...args }) => {
    const { eventType, user } = await requireOwned(ctx, id);
    const data = clean(args);
    // On Free, questions can't be changed (kept as-is in case they upgrade again).
    if ((await getPlan(ctx, user)) === "free") data.questions = eventType.questions;
    await validate(ctx, user._id, data, id);
    await ctx.db.patch(id, data);
  },
});

export const setActive = mutation({
  args: { id: v.id("eventTypes"), isActive: v.boolean() },
  handler: async (ctx, { id, isActive }) => {
    await requireOwned(ctx, id);
    await ctx.db.patch(id, { isActive });
  },
});

export const remove = mutation({
  args: { id: v.id("eventTypes") },
  handler: async (ctx, { id }) => {
    await requireOwned(ctx, id);
    const hasBookings = await ctx.db
      .query("bookings")
      .withIndex("by_eventType", (q) => q.eq("eventTypeId", id))
      .first();
    // Keep it (hidden) if bookings point at it, so booking history stays intact.
    if (hasBookings) await ctx.db.patch(id, { deletedAt: Date.now(), isActive: false });
    else await ctx.db.delete(id);
  },
});

async function requireOwned(ctx: QueryCtx, id: Id<"eventTypes">): Promise<{ eventType: Doc<"eventTypes">; user: Doc<"users"> }> {
  const user = await requireUser(ctx);
  const eventType = await ctx.db.get(id);
  if (!eventType || eventType.userId !== user._id || eventType.deletedAt) throw new ConvexError("Event type not found.");
  return { eventType, user };
}

function clean(f: EventTypeFields): EventTypeFields {
  const questions = f.questions?.map((q) => ({ label: q.label.trim(), required: q.required })).filter((q) => q.label);
  return {
    ...f,
    title: f.title.trim(),
    slug: f.slug.trim().toLowerCase(),
    description: f.description?.trim() || undefined,
    location: f.location?.trim() || undefined,
    questions: questions?.length ? questions : undefined,
  };
}

async function validate(ctx: QueryCtx, userId: Id<"users">, f: EventTypeFields, selfId?: Id<"eventTypes">) {
  const error = eventTypeError(f) ?? slugError(f.slug);
  if (error) throw new ConvexError(error);
  const clash = (await ownEventTypes(ctx, userId)).find((e) => e.slug === f.slug && e._id !== selfId);
  if (clash) throw new ConvexError("You already have an event with this URL.");
}
