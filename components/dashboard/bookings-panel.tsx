"use client";

import { useMutation, useQuery } from "convex/react";
import { CalendarClock, Loader2, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { errorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "upcoming", label: "Upcoming", empty: "When someone books time with you, it shows up here." },
  { key: "past", label: "Past", empty: "Meetings you've had will show up here." },
  { key: "cancelled", label: "Cancelled", empty: "No cancelled bookings." },
] as const;

export function BookingsPanel({ timezone }: { timezone: string }) {
  const data = useQuery(api.bookings.list);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("upcoming");
  const [cancelling, setCancelling] = useState<Doc<"bookings">>();
  const items = data?.[tab];
  const current = TABS.find((t) => t.key === tab)!;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-2xl font-light">Bookings</h2>
        <div className="flex rounded-full border bg-card p-1 text-sm">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn("rounded-full px-4 py-1.5 transition-colors", tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {t.label}
              {data && <span className="ml-1.5 opacity-70">{data[t.key].length}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {items === undefined ? (
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-[1.5rem]" />
            <Skeleton className="h-24 rounded-[1.5rem]" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center rounded-[1.75rem] border border-dashed px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <CalendarClock className="size-5" />
            </span>
            <p className="mt-4 font-medium">Nothing here yet</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">{current.empty}</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((b) => (
              <BookingRow key={b._id} booking={b} timezone={timezone} onCancel={tab === "upcoming" ? () => setCancelling(b) : undefined} />
            ))}
          </ul>
        )}
      </div>

      {cancelling && <CancelDialog booking={cancelling} onClose={() => setCancelling(undefined)} />}
    </section>
  );
}

function BookingRow({ booking: b, timezone, onCancel }: { booking: Doc<"bookings">; timezone: string; onCancel?: () => void }) {
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, { timeZone: timezone, ...o });
  const time = fmt({ hour: "numeric", minute: "2-digit" });

  return (
    <li className={cn("flex flex-col gap-4 rounded-[1.5rem] border bg-card p-5 sm:flex-row sm:items-center", b.status === "cancelled" && "opacity-60")}>
      <div className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-accent py-2 text-accent-foreground">
        <span className="text-[10px] uppercase tracking-[0.2em]">{fmt({ month: "short" }).format(b.startAt)}</span>
        <span className="font-display text-2xl font-light leading-none">{fmt({ day: "numeric" }).format(b.startAt)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground">
          {fmt({ weekday: "long" }).format(b.startAt)}, {time.format(b.startAt)} – {time.format(b.endAt)}
        </p>
        <p className="mt-0.5 font-medium">
          {b.title} <span className="font-normal text-muted-foreground">with</span> {b.guestName}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <a href={`mailto:${b.guestEmail}`} className="flex items-center gap-1 hover:text-foreground">
            <Mail className="size-3" /> {b.guestEmail}
          </a>
          {b.location && (
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="size-3 shrink-0" /> <span className="truncate">{b.location}</span>
            </span>
          )}
        </div>
        {(b.notes || b.answers?.length || b.cancelReason) && (
          <div className="mt-2 space-y-0.5 text-xs">
            {b.answers?.map((a) => (
              <p key={a.label}>
                <span className="text-muted-foreground">{a.label}:</span> {a.value}
              </p>
            ))}
            {b.notes && <p className="whitespace-pre-line">“{b.notes}”</p>}
            {b.cancelReason && (
              <p className="text-muted-foreground">
                Cancelled by {b.cancelledBy === "host" ? "you" : "guest"}: {b.cancelReason}
              </p>
            )}
          </div>
        )}
      </div>
      {onCancel && (
        <Button variant="outline" size="sm" className="shrink-0 rounded-full" onClick={onCancel}>
          Cancel
        </Button>
      )}
    </li>
  );
}

function CancelDialog({ booking, onClose }: { booking: Doc<"bookings">; onClose: () => void }) {
  const cancel = useMutation(api.bookings.cancel);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function onConfirm() {
    setBusy(true);
    try {
      await cancel({ id: booking._id, reason });
      toast.success(`Cancelled. ${booking.guestName} will get an email.`);
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel with {booking.guestName}?</AlertDialogTitle>
          <AlertDialogDescription>They&apos;ll get an email, and the time opens up again.</AlertDialogDescription>
        </AlertDialogHeader>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} placeholder="Reason (optional, shared with the guest)" />
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <Button variant="destructive" onClick={onConfirm} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Cancel booking
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
