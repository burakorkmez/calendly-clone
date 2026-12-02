"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EventTypeForm } from "@/components/dashboard/event-type-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function EditEventTypePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useCurrentUser();
  const data = useQuery(api.eventTypes.get, { id });

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Event types" title={data?.eventType.title ?? "Edit event type"} />
      {data === undefined || !user ? (
        <Skeleton className="mt-8 h-96 rounded-[1.75rem]" />
      ) : data === null ? (
        <div className="mt-8 rounded-[1.75rem] border bg-card p-8 text-center">
          <p className="font-display text-2xl font-light">Event type not found</p>
          <Button asChild variant="outline" className="mt-6 rounded-full">
            <Link href="/dashboard/event-types">Back to event types</Link>
          </Button>
        </div>
      ) : (
        <EventTypeForm key={data.eventType._id} eventType={data.eventType} username={user.username} plan={data.plan} />
      )}
    </div>
  );
}
