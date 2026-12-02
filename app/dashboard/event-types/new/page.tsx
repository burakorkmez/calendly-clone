"use client";

import { useQuery } from "convex/react";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { EventTypeForm } from "@/components/dashboard/event-type-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function NewEventTypePage() {
  const { user } = useCurrentUser();
  const data = useQuery(api.eventTypes.list);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Event types" title="New event type" />
      {!user || !data ? (
        <Skeleton className="mt-8 h-96 rounded-[1.75rem]" />
      ) : data.canCreate ? (
        <EventTypeForm username={user.username} plan={data.plan} />
      ) : (
        <div className="mt-8 rounded-[1.75rem] border bg-card p-8 text-center">
          <p className="font-display text-2xl font-light">You&apos;ve used your free event type</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Upgrade to Pro for unlimited event types, or edit the one you have.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/dashboard/event-types">Back to event types</Link>
            </Button>
            <Button asChild className="rounded-full">
              <Link href="/dashboard/settings#billing">
                <Sparkles /> See Pro
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
