import type { WebhookEvent } from "@clerk/backend";
import { registerRoutes } from "@convex-dev/stripe";
import { httpRouter } from "convex/server";
import { Webhook } from "svix";
import { components, internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

const http = httpRouter();

// Stripe → https://<deployment>.convex.site/stripe/webhook (verified with STRIPE_WEBHOOK_SECRET).
// The component keeps customers and subscriptions in sync; getPlan() reads them.
registerRoutes(http, components.stripe, { webhookPath: "/stripe/webhook" });

// Clerk → https://<deployment>.convex.site/clerk-users-webhook (verified with CLERK_WEBHOOK_SECRET).
http.route({
  path: "/clerk-users-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = process.env.CLERK_WEBHOOK_SECRET;
    if (!secret) return new Response("Webhook secret not configured", { status: 500 });

    let event: WebhookEvent;
    try {
      event = new Webhook(secret).verify(await request.text(), {
        "svix-id": request.headers.get("svix-id") ?? "",
        "svix-timestamp": request.headers.get("svix-timestamp") ?? "",
        "svix-signature": request.headers.get("svix-signature") ?? "",
      }) as unknown as WebhookEvent;
    } catch {
      return new Response("Invalid signature", { status: 400 });
    }

    if (event.type === "user.updated") {
      const d = event.data;
      const email = d.email_addresses.find((e) => e.id === d.primary_email_address_id)?.email_address;
      const name = [d.first_name, d.last_name].filter(Boolean).join(" ") || undefined;
      await ctx.runMutation(internal.accounts.syncProfile, { clerkId: d.id, name, email, imageUrl: d.image_url || undefined });
    } else if (event.type === "user.deleted" && event.data.id) {
      await ctx.runMutation(internal.accounts.closeAccount, { clerkId: event.data.id });
    }
    return new Response(null, { status: 200 });
  }),
});

export default http;
