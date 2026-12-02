"use client";

import { useMutation, useQuery } from "convex/react";
import { CalendarClock, Clock, Copy, MapPin, MoreHorizontal, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/use-current-user";
import { errorMessage } from "@/lib/errors";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function EventTypesPage() {
  const data = useQuery(api.eventTypes.list);
  const { user } = useCurrentUser();

  const newButton = data?.canCreate ? (
    <Button asChild size="lg" className="rounded-full">
      <Link href="/dashboard/event-types/new">
        <Plus /> New event type
      </Link>
    </Button>
  ) : data ? (
    <Button asChild size="lg" variant="outline" className="rounded-full">
      <Link href="/dashboard/settings#billing">
        <Sparkles /> Upgrade for more
      </Link>
    </Button>
  ) : null;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Event types"
        title="What people can book"
        description="Each event type gets its own booking link."
        action={newButton}
      />

      {data && !data.canCreate && (
        <p className="mt-6 rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
          The Free plan includes 1 event type. Pro gives you unlimited event types and removes Slotify branding.
        </p>
      )}

      <div className="mt-8">
        {data === undefined || !user ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 rounded-[1.75rem]" />
            <Skeleton className="h-48 rounded-[1.75rem]" />
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.items.map((eventType) => (
              <EventTypeCard key={eventType._id} eventType={eventType} username={user.username} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EventTypeCard({ eventType, username }: { eventType: Doc<"eventTypes">; username: string }) {
  const setActive = useMutation(api.eventTypes.setActive);
  const remove = useMutation(api.eventTypes.remove);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const path = `/${username}/${eventType.slug}`;

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.origin + path);
    toast.success("Link copied");
  }

  async function toggle(isActive: boolean) {
    try {
      await setActive({ id: eventType._id, isActive });
      toast.success(isActive ? "Event type turned on" : "Event type turned off");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function onDelete() {
    try {
      await remove({ id: eventType._id });
      toast.success("Event type deleted");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-[1.75rem] border bg-card transition-opacity", !eventType.isActive && "opacity-60")}>
      <div className="h-1.5" style={{ backgroundColor: eventType.color }} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/dashboard/event-types/${eventType._id}`} className="font-display text-2xl font-light hover:underline">
            {eventType.title}
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="More actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/event-types/${eventType._id}`}>
                  <Pencil /> Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={copyLink}>
                <Copy /> Copy link
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" /> {formatDuration(eventType.durationMinutes)}
          </span>
          {eventType.location && (
            <span className="flex min-w-0 items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{eventType.location}</span>
            </span>
          )}
        </div>
        {eventType.description && <p className="mt-3 line-clamp-2 text-sm">{eventType.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <button onClick={copyLink} className="min-w-0 truncate text-left text-sm text-muted-foreground hover:text-foreground">
            {path}
          </button>
          <label className="flex shrink-0 items-center gap-2 text-sm">
            {eventType.isActive ? "On" : "Off"}
            <Switch checked={eventType.isActive} onCheckedChange={toggle} aria-label="Accept bookings" />
          </label>
        </div>
      </div>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{eventType.title}”?</AlertDialogTitle>
            <AlertDialogDescription>Its booking link stops working. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center rounded-[1.75rem] border border-dashed px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <CalendarClock className="size-5" />
      </span>
      <p className="mt-4 font-display text-2xl font-light">No event types yet</p>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">Create one, like a 30-minute intro call, and share its link.</p>
      <Button asChild className="mt-6 rounded-full">
        <Link href="/dashboard/event-types/new">
          <Plus /> Create event type
        </Link>
      </Button>
    </div>
  );
}
