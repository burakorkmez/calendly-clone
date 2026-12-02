// Functions guests call without signing in. Never return host emails, Clerk ids or other guests' data.
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { bookableEventTypes, hostByUsername, openSlots, publicEventType, publicHost } from "./lib/booking";
import { getPlan } from "./lib/plan";

const DAY = 24 * 60 * 60_000;

/** Host profile page: /<username> */
export const profile = query({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    const host = await hostByUsername(ctx, username);
    if (!host) return null;
    const eventTypes = await bookableEventTypes(ctx, host);
    return {
      host: publicHost(host),
      eventTypes: eventTypes.map(publicEventType),
      branding: (await getPlan(ctx, host)) === "free",
    };
  },
});

/** Booking page: /<username>/<slug> */
export const eventType = query({
  args: { username: v.string(), slug: v.string() },
  handler: async (ctx, { username, slug }) => {
    const host = await hostByUsername(ctx, username);
    if (!host) return null;
    const eventType = (await bookableEventTypes(ctx, host)).find((e) => e.slug === slug);
    if (!eventType) return null;
    return {
      host: publicHost(host),
      eventType: publicEventType(eventType),
      branding: (await getPlan(ctx, host)) === "free",
    };
  },
});

/** Open start times (UTC ms) for one event type in [from, to). Live: updates as others book. */
export const slots = query({
  args: { eventTypeId: v.id("eventTypes"), from: v.number(), to: v.number() },
  handler: async (ctx, { eventTypeId, from, to }) => {
    if (to - from > 45 * DAY || to <= from) throw new ConvexError("Ask for at most 45 days at a time.");
    const eventType = await ctx.db.get(eventTypeId);
    const host = eventType && (await ctx.db.get(eventType.userId));
    if (!eventType || !host) return [];
    if (!(await bookableEventTypes(ctx, host)).some((e) => e._id === eventTypeId)) return [];
    return await openSlots(ctx, host, eventType, from, to);
  },
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createBooking = mutation({
  args: {
    eventTypeId: v.id("eventTypes"),
    start: v.number(),
    guestName: v.string(),
    guestEmail: v.string(),
    guestTimezone: v.string(),
    notes: v.optional(v.string()),
    answers: v.optional(v.array(v.object({ label: v.string(), value: v.string() }))),
  },
  handler: async (ctx, args) => {
    const guestName = args.guestName.trim();
    const guestEmail = args.guestEmail.trim().toLowerCase();
    const notes = args.notes?.trim() || undefined;
    if (!guestName || guestName.length > 100) throw new ConvexError("Enter your name.");
    if (!EMAIL.test(guestEmail) || guestEmail.length > 254) throw new ConvexError("Enter a valid email address.");
    if ((notes?.length ?? 0) > 1000) throw new ConvexError("Keep notes under 1000 characters.");
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: args.guestTimezone });
    } catch {
      throw new ConvexError("Unknown time zone.");
    }

    const eventType = await ctx.db.get(args.eventTypeId);
    const host = eventType && (await ctx.db.get(eventType.userId));
    if (!eventType || !host || !(await bookableEventTypes(ctx, host)).some((e) => e._id === eventType._id)) {
      throw new ConvexError("This event isn't taking bookings right now.");
    }

    // Custom questions (Pro): keep only answers to real questions, and require the required ones.
    const questions = (await getPlan(ctx, host)) === "pro" ? (eventType.questions ?? []) : [];
    const answers = questions.map((q) => ({
      label: q.label,
      value: (args.answers?.find((a) => a.label === q.label)?.value ?? "").trim().slice(0, 1000),
    }));
    const missing = questions.find((q, i) => q.required && !answers[i].value);
    if (missing) throw new ConvexError(`Please answer: ${missing.label}`);

    // Re-check the slot inside this transaction. Convex mutations are serializable, so if two
    // guests race for the same time, only one commits; the other retries and sees it taken.
    const open = await openSlots(ctx, host, eventType, args.start, args.start + 1);
    if (!open.includes(args.start)) throw new ConvexError("That time was just taken. Please pick another.");

    const cancelToken = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
    const bookingId = await ctx.db.insert("bookings", {
      hostId: host._id,
      eventTypeId: eventType._id,
      title: eventType.title,
      durationMinutes: eventType.durationMinutes,
      location: eventType.location,
      startAt: args.start,
      endAt: args.start + eventType.durationMinutes * 60_000,
      guestName,
      guestEmail,
      guestTimezone: args.guestTimezone,
      notes,
      answers: answers.filter((a) => a.value),
      status: "confirmed",
      cancelToken,
    });
    await ctx.scheduler.runAfter(0, internal.emails.sendForBooking, { bookingId, kind: "confirmed" });
    return { cancelToken };
  },
});

/** The guest's view of their booking: /b/<token> */
export const booking = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const b = await ctx.db
      .query("bookings")
      .withIndex("by_cancelToken", (q) => q.eq("cancelToken", token))
      .unique();
    const host = b && (await ctx.db.get(b.hostId));
    if (!b || !host) return null;
    return {
      title: b.title,
      startAt: b.startAt,
      endAt: b.endAt,
      location: b.location,
      guestName: b.guestName,
      guestEmail: b.guestEmail,
      guestTimezone: b.guestTimezone,
      status: b.status,
      started: b.startAt < Date.now(),
      cancelledBy: b.cancelledBy,
      host: publicHost(host),
    };
  },
});

export const cancelByToken = mutation({
  args: { token: v.string(), reason: v.optional(v.string()) },
  handler: async (ctx, { token, reason }) => {
    const b = await ctx.db
      .query("bookings")
      .withIndex("by_cancelToken", (q) => q.eq("cancelToken", token))
      .unique();
    if (!b) throw new ConvexError("Booking not found.");
    if (b.status === "cancelled") return; // already done; clicking twice is fine
    if (b.startAt < Date.now()) throw new ConvexError("This meeting has already started.");
    await ctx.db.patch(b._id, { status: "cancelled", cancelledBy: "guest", cancelReason: reason?.trim().slice(0, 500) || undefined });
    await ctx.scheduler.runAfter(0, internal.emails.sendForBooking, { bookingId: b._id, kind: "cancelled" });
  },
});
