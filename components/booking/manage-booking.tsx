"use client";

import { useMutation, useQuery } from "convex/react";
import { CalendarX, Check, Clock, Loader2, MapPin } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { HostAvatar } from "@/components/booking/public-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import { errorMessage } from "@/lib/errors";

export function ManageBooking() {
  const { token } = useParams<{ token: string }>();
  const booking = useQuery(api.public.booking, { token });
  const cancel = useMutation(api.public.cancelByToken);
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  if (booking === undefined) return <Skeleton className="mx-auto h-96 max-w-xl rounded-[2rem]" />;
  if (booking === null) {
    return (
      <Card>
        <CalendarX className="mx-auto size-6 text-muted-foreground" />
        <h1 className="mt-4 text-center font-display text-3xl font-light">Booking not found</h1>
        <p className="mt-2 text-center text-muted-foreground">Check the link in your confirmation email.</p>
      </Card>
    );
  }

  // Shown in the guest's own time zone, as chosen when booking.
  const tz = booking.guestTimezone;
  const day = new Intl.DateTimeFormat(undefined, { timeZone: tz, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(booking.startAt);
  const time = new Intl.DateTimeFormat(undefined, { timeZone: tz, hour: "numeric", minute: "2-digit" });
  const cancelled = booking.status === "cancelled";
  const past = booking.started;

  async function onCancel() {
    setBusy(true);
    try {
      await cancel({ token, reason });
      toast.success("Booking cancelled");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-col items-center text-center">
        <span className={`flex size-12 items-center justify-center rounded-full ${cancelled ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}>
          {cancelled ? <CalendarX className="size-5" /> : <Check className="size-5" />}
        </span>
        <p className="eyebrow mt-5 text-primary">{cancelled ? "Cancelled" : past ? "Past booking" : "Confirmed"}</p>
        <h1 className={`mt-3 font-display text-4xl font-light ${cancelled ? "line-through decoration-1 opacity-60" : ""}`}>{booking.title}</h1>
      </div>

      <div className="mt-8 space-y-3 rounded-2xl bg-muted/50 p-5 text-sm">
        <p className="flex items-center gap-3">
          <HostAvatar name={booking.host.name} imageUrl={booking.host.imageUrl} className="size-6" /> with {booking.host.name}
        </p>
        <p className="flex items-center gap-3">
          <Clock className="size-4 text-muted-foreground" />
          {day}, {time.format(booking.startAt)} – {time.format(booking.endAt)}
        </p>
        {booking.location && !cancelled && (
          <p className="flex items-center gap-3 break-all">
            <MapPin className="size-4 shrink-0 text-muted-foreground" /> {booking.location}
          </p>
        )}
      </div>

      {cancelled ? (
        <Button asChild className="mt-8 w-full rounded-full">
          <Link href={`/${booking.host.username}`}>Book another time</Link>
        </Button>
      ) : past ? null : confirming ? (
        <div className="mt-8 space-y-3">
          <Label htmlFor="reason">
            Reason <span className="font-normal text-muted-foreground">(optional, shared with {booking.host.name})</span>
          </Label>
          <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} />
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1 rounded-full" onClick={() => setConfirming(false)}>
              Keep booking
            </Button>
            <Button variant="destructive" className="flex-1 rounded-full" onClick={onCancel} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Cancel booking
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="mt-8 w-full rounded-full" onClick={() => setConfirming(true)}>
          Cancel this booking
        </Button>
      )}
    </Card>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-xl rounded-[2rem] border bg-card p-6 shadow-2xl shadow-black/10 sm:p-10">{children}</div>;
}
