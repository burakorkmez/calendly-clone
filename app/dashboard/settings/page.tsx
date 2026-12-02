"use client";

import { useClerk } from "@clerk/nextjs";
import { useAction, useMutation, useQuery } from "convex/react";
import { Check, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/use-current-user";
import { errorMessage } from "@/lib/errors";

export default function SettingsPage() {
  const { user } = useCurrentUser();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader eyebrow="Settings" title="Your account" />
      {user ? (
        <>
          <UsernameCard user={user} />
          <BillingCard />
          <AccountCard />
        </>
      ) : (
        <Skeleton className="h-96 rounded-[1.75rem]" />
      )}
    </div>
  );
}

function Card({ id, title, description, children }: { id?: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 rounded-[1.75rem] border bg-card p-6 sm:p-8">
      <h2 className="font-display text-2xl font-light">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function UsernameCard({ user }: { user: Doc<"users"> }) {
  const save = useMutation(api.users.completeOnboarding);
  const [username, setUsername] = useState(user.username);
  const status = useQuery(api.users.usernameStatus, username && username !== user.username ? { username } : "skip");
  const [busy, setBusy] = useState(false);
  const changed = username !== user.username;

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await save({ username, timezone: user.timezone });
      toast.success("Link updated");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Your link" description="Changing it breaks links you've already shared.">
      <form onSubmit={onSave} className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex h-9 flex-1 items-center rounded-md border border-input bg-background text-sm focus-within:ring-3 focus-within:ring-ring/50">
            <span className="pl-3 text-muted-foreground">{window.location.host}/</span>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
              className="h-full min-w-0 flex-1 bg-transparent pr-3 outline-none"
            />
          </div>
          <Button type="submit" className="rounded-full" disabled={!changed || !status?.available || busy}>
            {busy && <Loader2 className="animate-spin" />} Save
          </Button>
        </div>
        <p className="min-h-5 text-xs text-destructive">{changed ? status?.error : null}</p>
      </form>
    </Card>
  );
}

function BillingCard() {
  const billing = useQuery(api.billing.status);
  const checkout = useAction(api.billing.createCheckout);
  const portal = useAction(api.billing.createPortal);
  const [busy, setBusy] = useState(false);
  const upgraded = useSearchParams().get("upgraded");

  useEffect(() => {
    if (upgraded) toast.success("Welcome to Pro! It can take a few seconds to show here.");
  }, [upgraded]);

  async function go(open: typeof checkout) {
    setBusy(true);
    try {
      window.location.href = await open({ origin: window.location.origin });
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  }

  if (!billing) return <Skeleton className="h-48 rounded-[1.75rem]" />;
  const pro = billing.plan === "pro";
  const sub = billing.subscription;
  const date = sub && new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" }).format(sub.currentPeriodEnd * (sub.currentPeriodEnd < 1e12 ? 1000 : 1));

  return (
    <Card id="billing" title="Plan & billing">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-display text-3xl font-light">{pro ? "Pro" : "Free"}</p>
            <Badge variant={pro ? "default" : "secondary"}>{pro ? "$12 / month" : "$0"}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {pro && sub?.cancelAtPeriodEnd
              ? `Pro ends on ${date}. You'll move to Free after that.`
              : pro && date
                ? `Renews on ${date}.`
                : "1 event type, with Slotify branding on your booking page."}
          </p>
        </div>
        {pro ? (
          <Button variant="outline" className="rounded-full" onClick={() => go(portal)} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <ExternalLink />} Manage billing
          </Button>
        ) : (
          <Button className="rounded-full" onClick={() => go(checkout)} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} Upgrade to Pro
          </Button>
        )}
      </div>
      {!pro && (
        <ul className="mt-6 grid gap-2 border-t pt-6 text-sm sm:grid-cols-2">
          {["Unlimited event types", "Custom booking questions", "No Slotify branding", "Cancel anytime"].map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className="size-4 text-primary" /> {f}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function AccountCard() {
  const clerk = useClerk();
  return (
    <Card title="Account" description="Name, photo, email, sign-in methods, and deleting your account.">
      <Button variant="outline" className="rounded-full" onClick={() => clerk.openUserProfile()}>
        Manage account
      </Button>
    </Card>
  );
}
