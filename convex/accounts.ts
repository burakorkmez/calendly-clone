// Keeps Slotify in step with Clerk: profile edits, and cleanup when someone deletes their account.
import { StripeSubscriptions } from "@convex-dev/stripe";
import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";

const stripe = new StripeSubscriptions(components.stripe, {});

export const syncProfile = internalMutation({
  args: { clerkId: v.string(), name: v.optional(v.string()), email: v.optional(v.string()), imageUrl: v.optional(v.string()) },
  handler: async (ctx, { clerkId, ...profile }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (user) await ctx.db.patch(user._id, profile);
  },
});

/**
 * Step 1 of account deletion: cancel upcoming bookings (guests get an email), stop billing,
 * then purge the data a few minutes later, once those emails have gone out.
 */
export const closeAccount = internalMutation({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) return;

    const upcoming = await ctx.db
      .query("bookings")
      .withIndex("by_host_start", (q) => q.eq("hostId", user._id).gt("startAt", Date.now()))
      .collect();
    for (const b of upcoming.filter((b) => b.status === "confirmed")) {
      await ctx.db.patch(b._id, { status: "cancelled", cancelledBy: "host", cancelReason: "The host closed their Slotify account." });
      await ctx.scheduler.runAfter(0, internal.emails.sendForBooking, { bookingId: b._id, kind: "cancelled" });
    }
    await ctx.scheduler.runAfter(0, internal.accounts.cancelBilling, { clerkId });
    await ctx.scheduler.runAfter(10 * 60_000, internal.accounts.purge, { userId: user._id });
  },
});

export const cancelBilling = internalAction({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const subscriptions = await ctx.runQuery(components.stripe.public.listSubscriptionsByUserId, { userId: clerkId });
    for (const s of subscriptions.filter((s) => s.status !== "canceled")) {
      await stripe.cancelSubscription(ctx, { stripeSubscriptionId: s.stripeSubscriptionId, cancelAtPeriodEnd: false });
    }
  },
});

/** Step 2: delete the user's bookings, event types and profile. */
export const purge = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_host_start", (q) => q.eq("hostId", userId))
      .collect();
    const eventTypes = await ctx.db
      .query("eventTypes")
      .withIndex("by_user_slug", (q) => q.eq("userId", userId))
      .collect();
    for (const doc of [...bookings, ...eventTypes]) await ctx.db.delete(doc._id);
    if (await ctx.db.get(userId)) await ctx.db.delete(userId);
  },
});
