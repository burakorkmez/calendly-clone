import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";

/** The host's bookings for the dashboard tabs. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    // ponytail: loads every booking; paginate per tab if a host ever has thousands.
    const all = await ctx.db
      .query("bookings")
      .withIndex("by_host_start", (q) => q.eq("hostId", user._id))
      .collect();
    const now = Date.now();
    const confirmed = all.filter((b) => b.status === "confirmed");
    return {
      upcoming: confirmed.filter((b) => b.endAt > now),
      past: confirmed.filter((b) => b.endAt <= now).reverse().slice(0, 100),
      cancelled: all.filter((b) => b.status === "cancelled").reverse().slice(0, 100),
    };
  },
});

export const cancel = mutation({
  args: { id: v.id("bookings"), reason: v.optional(v.string()) },
  handler: async (ctx, { id, reason }) => {
    const user = await requireUser(ctx);
    const b = await ctx.db.get(id);
    if (!b || b.hostId !== user._id) throw new ConvexError("Booking not found.");
    if (b.status === "cancelled") return;
    if (b.endAt < Date.now()) throw new ConvexError("This meeting is already over.");
    await ctx.db.patch(id, { status: "cancelled", cancelledBy: "host", cancelReason: reason?.trim().slice(0, 500) || undefined });
    await ctx.scheduler.runAfter(0, internal.emails.sendForBooking, { bookingId: id, kind: "cancelled" });
  },
});
