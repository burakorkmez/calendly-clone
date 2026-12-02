import { components } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

export const FREE_EVENT_TYPE_LIMIT = 1;

// past_due keeps Pro while Stripe retries the card, so one failed payment doesn't hide event types.
const PRO_STATUSES = ["active", "trialing", "past_due"];

/** Which plan the user is on, read from the Stripe subscriptions the webhook keeps in sync. */
export async function getPlan(ctx: QueryCtx, user: Doc<"users">): Promise<"free" | "pro"> {
  const subscriptions = await ctx.runQuery(components.stripe.public.listSubscriptionsByUserId, { userId: user.clerkId });
  return subscriptions.some((s) => PRO_STATUSES.includes(s.status)) ? "pro" : "free";
}
