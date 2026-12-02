import { ConvexError } from "convex/values";
import type { QueryCtx } from "../_generated/server";

/** The signed-in user's profile. Throws if signed out or not onboarded. Use in every owner-only function. */
export async function requireUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError("You need to be signed in.");
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();
  if (!user) throw new ConvexError("Finish setting up your account first.");
  return user;
}
