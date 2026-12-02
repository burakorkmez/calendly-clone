import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { availabilityError, toMinutes } from "./lib/availability";
import { normalizeUsername, usernameError } from "./lib/username";

async function userByClerkId(ctx: QueryCtx, clerkId: string) {
  return await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
    .unique();
}

/** The signed-in user's Slotify profile, or null if they haven't finished onboarding. */
export const current = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return await userByClerkId(ctx, identity.subject);
  },
});

/** Live check for the onboarding form. The mutation re-checks, so this is only for feedback. */
export const usernameStatus = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const username = normalizeUsername(args.username);
    const error = usernameError(username);
    if (error) return { available: false, error };

    const identity = await ctx.auth.getUserIdentity();
    const taken = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique();
    if (taken && taken.clerkId !== identity?.subject) return { available: false, error: "That username is taken." };
    return { available: true, error: null };
  },
});

/** Creates the user's profile on first run (or updates username/timezone if run again). */
export const completeOnboarding = mutation({
  args: { username: v.string(), timezone: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("You need to be signed in.");

    const username = normalizeUsername(args.username);
    const error = usernameError(username);
    if (error) throw new ConvexError(error);
    if (!isValidTimezone(args.timezone)) throw new ConvexError("Pick a valid time zone.");

    // Mutations are transactional, so two people can't claim the same username at once.
    const taken = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique();
    if (taken && taken.clerkId !== identity.subject) throw new ConvexError("That username is taken.");

    const profile = {
      email: identity.email,
      name: identity.name,
      imageUrl: identity.pictureUrl,
      username,
      timezone: args.timezone,
    };

    const existing = await userByClerkId(ctx, identity.subject);
    if (existing) {
      await ctx.db.patch(existing._id, profile);
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      ...profile,
      // Sensible defaults: Mon–Fri, 9:00–17:00 in the user's own time zone.
      weeklyHours: [1, 2, 3, 4, 5].map((day) => ({ day, start: "09:00", end: "17:00" })),
      bufferMinutes: 0,
      minNoticeMinutes: 240,
      maxDaysAhead: 60,
      blockedDates: [],
    });
  },
});

/** Saves the availability editor: weekly hours, time zone, scheduling rules and days off. */
export const updateAvailability = mutation({
  args: {
    timezone: v.string(),
    weeklyHours: v.array(v.object({ day: v.number(), start: v.string(), end: v.string() })),
    bufferMinutes: v.number(),
    minNoticeMinutes: v.number(),
    maxDaysAhead: v.number(),
    blockedDates: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const error = availabilityError(args) ?? (isValidTimezone(args.timezone) ? null : "Pick a valid time zone.");
    if (error) throw new ConvexError(error);

    await ctx.db.patch(user._id, {
      ...args,
      weeklyHours: [...args.weeklyHours].sort((a, b) => a.day - b.day || toMinutes(a.start) - toMinutes(b.start)),
      blockedDates: [...new Set(args.blockedDates)].sort(),
    });
  },
});

function isValidTimezone(timezone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}
