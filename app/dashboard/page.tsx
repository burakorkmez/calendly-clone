"use client";

import { CalendarClock, Check, Clock, Copy, ExternalLink, Share2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { BookingsPanel } from "@/components/dashboard/bookings-panel";
import { Button } from "@/components/ui/button";
import type { Doc } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/use-current-user";

// The dashboard layout only renders this once the profile has loaded.
export default function DashboardHome() {
  const { user } = useCurrentUser();
  const [copied, setCopied] = useState(false);
  if (!user) return null;

  const link = `${window.location.origin}/${user.username}`;
  const firstName = user.name?.split(" ")[0];

  async function copyLink() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="eyebrow text-primary">Dashboard</p>
      <h1 className="mt-3 font-display text-4xl font-light tracking-tight sm:text-5xl">
        Welcome{firstName ? `, ${firstName}` : ""}.
      </h1>

      {/* Booking link card */}
      <div className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ink-foreground sm:p-8">
        <Image
          src="/images/lounge.jpg"
          alt=""
          width={880}
          height={1168}
          className="absolute inset-y-0 right-0 h-full w-1/2 object-cover object-[50%_35%] opacity-60 [mask-image:linear-gradient(to_right,transparent,black_70%)]"
        />
        <div className="relative">
          <p className="eyebrow text-ink-foreground/70">Your booking link</p>
          <p className="mt-3 break-all font-display text-2xl font-light sm:text-3xl">
            {window.location.host}/{user.username}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={copyLink} className="rounded-full bg-ink-foreground text-ink hover:bg-ink-foreground/90">
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy link"}
            </Button>
            <Button asChild variant="ghost" className="rounded-full border border-ink-foreground/30 text-ink-foreground hover:bg-white/10 hover:text-ink-foreground">
              <Link href={`/${user.username}`} target="_blank">
                <ExternalLink /> View page
              </Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-ink-foreground/60">Guests pick a time from your open hours. No account needed.</p>
        </div>
      </div>

      <div className="mt-12">
        <BookingsPanel timezone={user.timezone} />
      </div>

      {/* Getting started */}
      <h2 className="mt-12 font-display text-2xl font-light">Getting started</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Step href="/dashboard/event-types" icon={CalendarClock} title="Create an event type" body="For example a 30-minute intro call." />
        <Step href="/dashboard/availability" icon={Clock} title="Check your hours" body={hoursSummary(user)} />
        <Step href={`/${user.username}`} icon={Share2} title="Share your link" body="Add it to your email signature or bio." />
      </div>
    </div>
  );
}

function Step({ href, icon: Icon, title, body }: { href?: string; icon: typeof Clock; title: string; body: string }) {
  const content = (
    <>
      <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon className="size-4" />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </>
  );
  const className = "block rounded-[1.5rem] border bg-card p-5";
  return href ? (
    <Link href={href} className={`${className} transition-colors hover:border-primary/40`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

function hoursSummary(user: Doc<"users">) {
  const days = new Set(user.weeklyHours.map((r) => r.day)).size;
  const tz = user.timezone.replaceAll("_", " ");
  return days ? `${days} day${days === 1 ? "" : "s"} a week · ${tz}` : `No hours set yet · ${tz}`;
}
