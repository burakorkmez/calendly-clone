import { StripeSubscriptions } from "@convex-dev/stripe";
import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { action, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { getPlan } from "./lib/plan";

// Reads STRIPE_SECRET_KEY from the Convex environment.
const stripe = new StripeSubscriptions(components.stripe, {});

/** Plan + subscription details for the settings page. */
export const status = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const subscriptions = await ctx.runQuery(components.stripe.public.listSubscriptionsByUserId, { userId: user.clerkId });
    const current = subscriptions.sort((a, b) => b.currentPeriodEnd - a.currentPeriodEnd)[0];
    return {
      plan: await getPlan(ctx, user),
      subscription: current && {
        status: current.status,
        currentPeriodEnd: current.currentPeriodEnd,
        cancelAtPeriodEnd: current.cancelAtPeriodEnd,
      },
    };
  },
});

/** Starts Stripe Checkout for Pro and returns its URL. */
export const createCheckout = action({
  args: { origin: v.string() },
  handler: async (ctx, { origin }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("You need to be signed in.");
    const priceId = process.env.STRIPE_PRO_PRICE_ID;
    if (!priceId) throw new ConvexError("Billing isn't set up yet.");
    const base = safeOrigin(origin);

    const { customerId } = await stripe.getOrCreateCustomer(ctx, {
      userId: identity.subject,
      email: identity.email,
      name: identity.name,
    });
    const session = await stripe.createCheckoutSession(ctx, {
      priceId,
      customerId,
      mode: "subscription",
      successUrl: `${base}/dashboard/settings?upgraded=1`,
      cancelUrl: `${base}/dashboard/settings`,
      subscriptionMetadata: { userId: identity.subject },
      params: { allow_promotion_codes: true },
    });
    if (!session.url) throw new ConvexError("Couldn't start checkout. Please try again.");
    return session.url;
  },
});

/** Opens the Stripe Customer Portal (change card, cancel, invoices) and returns its URL. */
export const createPortal = action({
  args: { origin: v.string() },
  handler: async (ctx, { origin }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("You need to be signed in.");
    const customer = await ctx.runQuery(components.stripe.public.getCustomerByUserId, { userId: identity.subject });
    if (!customer) throw new ConvexError("No billing account yet. Upgrade first.");
    const portal = await stripe.createCustomerPortalSession(ctx, {
      customerId: customer.stripeCustomerId,
      returnUrl: `${safeOrigin(origin)}/dashboard/settings`,
    });
    return portal.url;
  },
});

/** Only send people back to our own site after Stripe (never to an arbitrary URL). */
function safeOrigin(origin: string) {
  const allowed = [process.env.SITE_URL ?? "https://slotify.fun", "http://localhost:3000", "http://localhost:3001"];
  return allowed.includes(origin) ? origin : allowed[0];
}
