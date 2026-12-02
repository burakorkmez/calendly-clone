import resend from "@convex-dev/resend/convex.config.js";
import stripe from "@convex-dev/stripe/convex.config.js";
import { defineApp } from "convex/server";

const app = defineApp();
app.use(resend); // durable email sending with status tracking
app.use(stripe); // Stripe customers, subscriptions and webhook sync

export default app;
