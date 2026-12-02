import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Free starts at sign-up. Pro goes to billing (sign-in first if needed), which opens Stripe Checkout.
const PLANS = [
  {
    name: "Free",
    price: "$0",
    blurb: "Everything you need to start taking bookings.",
    features: ["1 event type", "Unlimited bookings", "Personal booking page", "Email confirmations with calendar invite"],
    cta: "Start for free",
    href: "/sign-up",
  },
  {
    name: "Pro",
    price: "$12",
    blurb: "For people whose calendar is their business.",
    features: ["Unlimited event types", "Custom booking questions", "No Slotify branding", "Everything in Free"],
    cta: "Go Pro",
    href: "/dashboard/settings#billing",
    featured: true,
  },
];

export function Pricing() {
  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      {PLANS.map((plan) =>
        plan.featured ? (
          <div key={plan.name} className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-ink-foreground shadow-2xl shadow-black/20">
            <Image
              src="/images/lounge.jpg"
              alt=""
              fill
              sizes="(min-width: 768px) 28rem, 100vw"
              className="object-cover object-[50%_30%] opacity-25"
            />
            <div className="relative">
              <PlanBody plan={plan} />
              <Button asChild size="lg" className="mt-8 w-full rounded-full bg-ink-foreground text-ink hover:bg-ink-foreground/90">
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div key={plan.name} className="rounded-[2rem] border bg-card p-8">
            <PlanBody plan={plan} />
            <Button asChild size="lg" variant="outline" className="mt-8 w-full rounded-full bg-transparent">
              <Link href={plan.href}>{plan.cta}</Link>
            </Button>
          </div>
        ),
      )}
    </div>
  );
}

function PlanBody({ plan }: { plan: (typeof PLANS)[number] }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <p className="eyebrow opacity-70">{plan.name}</p>
        {plan.featured && (
          <span className="rounded-full border border-current/30 px-3 py-1 text-[10px] uppercase tracking-[0.25em]">Popular</span>
        )}
      </div>
      <p className="mt-6 flex items-baseline gap-2">
        <span className="font-display text-6xl font-extralight">{plan.price}</span>
        <span className="text-sm opacity-60">/ month</span>
      </p>
      <p className="mt-3 text-sm opacity-75">{plan.blurb}</p>
      <ul className="mt-8 space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-center gap-3">
            <Check className="size-4 shrink-0 opacity-70" />
            {f}
          </li>
        ))}
      </ul>
    </>
  );
}
