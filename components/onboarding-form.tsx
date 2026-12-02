"use client";

import { useMutation, useQuery } from "convex/react";
import { Check, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthError } from "@/components/auth-error";
import { TimezoneSelect } from "@/components/timezone-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { errorMessage } from "@/lib/errors";

export function OnboardingForm() {
  const router = useRouter();
  const { isLoading, isAuthenticated, user } = useCurrentUser();

  // Already onboarded? Go straight to the dashboard.
  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  if (isLoading || user) return <FormSkeleton />;
  if (!isAuthenticated) return <AuthError />;
  return <Form onDone={() => router.replace("/dashboard")} />;
}

function Form({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [timezone, setTimezone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [submitting, setSubmitting] = useState(false);
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const status = useQuery(api.users.usernameStatus, username ? { username } : "skip");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await completeOnboarding({ username, timezone });
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm rounded-[1.75rem] border bg-card p-8 shadow-xl shadow-black/5">
      <p className="eyebrow text-primary">Step 1 of 1</p>
      <h1 className="mt-3 font-display text-3xl font-light">Claim your link</h1>
      <p className="mt-2 text-sm text-muted-foreground">This is the address people use to book time with you.</p>

      <div className="mt-8 space-y-2">
        <Label htmlFor="username">Username</Label>
        <div className="flex h-10 items-center rounded-md border border-input bg-background focus-within:ring-3 focus-within:ring-ring/50">
          <span className="pl-3 text-sm text-muted-foreground">{window.location.host}/</span>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
            placeholder="your-name"
            autoComplete="off"
            autoFocus
            required
            className="h-full border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
          />
          <span className="pr-3">
            {username && status === undefined && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
            {status?.available && <Check className="size-4 text-emerald-600" />}
            {status && !status.available && <X className="size-4 text-destructive" />}
          </span>
        </div>
        <p className="min-h-5 text-xs text-destructive">{status?.error}</p>
      </div>

      <div className="mt-2 space-y-2">
        <Label htmlFor="timezone">Time zone</Label>
        <TimezoneSelect id="timezone" value={timezone} onChange={setTimezone} />
        <p className="text-xs text-muted-foreground">Detected from your browser. Your hours are shown in this time zone.</p>
      </div>

      <Button type="submit" size="lg" className="mt-8 w-full rounded-full" disabled={!status?.available || submitting}>
        {submitting && <Loader2 className="size-4 animate-spin" />}
        Continue
      </Button>
    </form>
  );
}

function FormSkeleton() {
  return (
    <div className="w-full max-w-sm space-y-4 rounded-[1.75rem] border bg-card p-8">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="mt-6 h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="mt-4 h-11 w-full rounded-full" />
    </div>
  );
}
