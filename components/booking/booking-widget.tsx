"use client";

import { TZDate } from "@date-fns/tz";
import { useMutation, useQuery } from "convex/react";
import { format, parseISO, startOfMonth } from "date-fns";
import { ArrowLeft, CalendarPlus, Check, Clock, Globe, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { HostAvatar } from "@/components/booking/public-shell";
import { TimezoneSelect } from "@/components/timezone-select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { buildIcs } from "@/convex/lib/ics";
import { isoDate } from "@/convex/lib/slots";
import { errorMessage } from "@/lib/errors";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  host: { name: string; username: string; imageUrl?: string };
  eventType: {
    _id: Id<"eventTypes">;
    title: string;
    description?: string;
    durationMinutes: number;
    color: string;
    questions: { label: string; required: boolean }[];
  };
};

export function BookingWidget({ host, eventType }: Props) {
  const [timezone, setTimezone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [pickedDate, setPickedDate] = useState<string>();
  const [slot, setSlot] = useState<number>();
  const [step, setStep] = useState<"pick" | "form" | "done">("pick");
  const [cancelToken, setCancelToken] = useState<string>();

  // Month boundaries in the guest's time zone, as UTC ms.
  const from = new TZDate(month.getFullYear(), month.getMonth(), 1, timezone).getTime();
  const to = new TZDate(month.getFullYear(), month.getMonth() + 1, 1, timezone).getTime();
  const slots = useQuery(api.public.slots, { eventTypeId: eventType._id, from, to });

  // Slots grouped by the guest's local date ("2026-12-17" -> [ms, ms, ...]).
  const byDay = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const s of slots ?? []) {
      const key = isoDate(new TZDate(s, timezone));
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return map;
  }, [slots, timezone]);

  // Default to the first open day once slots load; keep the guest's pick while it's still open.
  const day = pickedDate && byDay.has(pickedDate) ? pickedDate : byDay.keys().next().value;
  const timeFmt = new Intl.DateTimeFormat(undefined, { timeZone: timezone, hour: "numeric", minute: "2-digit" });
  const dayFmt = new Intl.DateTimeFormat(undefined, { timeZone: timezone, weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="overflow-hidden rounded-[2rem] border bg-card shadow-2xl shadow-black/10">
      <div className="h-1.5" style={{ backgroundColor: eventType.color }} />
      <div className="grid lg:grid-cols-[18rem_1fr]">
        {/* Event details */}
        <aside className="border-b p-6 sm:p-8 lg:border-r lg:border-b-0">
          {step !== "pick" && step !== "done" && (
            <Button variant="ghost" size="sm" className="-ml-2 mb-4 rounded-full" onClick={() => setStep("pick")}>
              <ArrowLeft /> Back
            </Button>
          )}
          <div className="flex items-center gap-3">
            <HostAvatar name={host.name} imageUrl={host.imageUrl} className="size-10" />
            <Link href={`/${host.username}`} className="text-sm text-muted-foreground hover:text-foreground">
              {host.name}
            </Link>
          </div>
          <h1 className="mt-4 font-display text-3xl font-light leading-tight">{eventType.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4" /> {formatDuration(eventType.durationMinutes)}
          </p>
          {slot && step !== "pick" && (
            <p className="mt-2 flex items-start gap-2 text-sm font-medium">
              <CalendarPlus className="mt-0.5 size-4 shrink-0" />
              {dayFmt.format(slot)}, {timeFmt.format(slot)}
            </p>
          )}
          {eventType.description && <p className="mt-5 text-sm whitespace-pre-line text-muted-foreground">{eventType.description}</p>}
        </aside>

        <section className="p-6 sm:p-8">
          {step === "pick" && (
            <div className="grid gap-8 md:grid-cols-[auto_1fr]">
              <div>
                <h2 className="font-display text-2xl font-light">Pick a day</h2>
                <Calendar
                  mode="single"
                  month={month}
                  onMonthChange={setMonth}
                  selected={day ? parseISO(day) : undefined}
                  onSelect={(d) => d && setPickedDate(format(d, "yyyy-MM-dd"))}
                  disabled={(d) => !byDay.has(format(d, "yyyy-MM-dd"))}
                  startMonth={startOfMonth(new Date())}
                  className={cn("mt-4 rounded-2xl p-0 transition-opacity", slots === undefined && "opacity-50")}
                />
                <div className="mt-6 space-y-2">
                  <Label htmlFor="guest-tz" className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="size-4" /> Your time zone
                  </Label>
                  <TimezoneSelect id="guest-tz" value={timezone} onChange={setTimezone} />
                </div>
              </div>

              <div className="min-w-0">
                <h2 className="font-display text-2xl font-light">{day ? dayFmt.format(byDay.get(day)![0]) : "Pick a time"}</h2>
                {slots === undefined ? (
                  <div className="mt-6 flex justify-center text-muted-foreground">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : !day ? (
                  <p className="mt-4 text-sm text-muted-foreground">No open times this month. Try the next one.</p>
                ) : (
                  <div className="mt-4 grid max-h-[22rem] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
                    {byDay.get(day)!.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setSlot(s);
                          setStep("form");
                        }}
                        className="rounded-full border px-3 py-2.5 text-sm tabular-nums transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground"
                      >
                        {timeFmt.format(s)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === "form" && slot && (
            <BookingForm
              eventTypeId={eventType._id}
              questions={eventType.questions}
              slot={slot}
              timezone={timezone}
              onBooked={(token) => {
                setCancelToken(token);
                setStep("done");
              }}
              onTaken={() => setStep("pick")}
            />
          )}

          {step === "done" && slot && cancelToken && (
            <Confirmation host={host} title={eventType.title} slot={slot} durationMinutes={eventType.durationMinutes} when={`${dayFmt.format(slot)}, ${timeFmt.format(slot)}`} cancelToken={cancelToken} />
          )}
        </section>
      </div>
    </div>
  );
}

function BookingForm({
  eventTypeId,
  questions,
  slot,
  timezone,
  onBooked,
  onTaken,
}: {
  eventTypeId: Id<"eventTypes">;
  questions: { label: string; required: boolean }[];
  slot: number;
  timezone: string;
  onBooked: (cancelToken: string) => void;
  onTaken: () => void;
}) {
  const createBooking = useMutation(api.public.createBooking);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ""));
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { cancelToken } = await createBooking({
        eventTypeId,
        start: slot,
        guestName: name,
        guestEmail: email,
        guestTimezone: timezone,
        notes,
        answers: questions.map((q, i) => ({ label: q.label, value: answers[i] })),
      });
      onBooked(cancelToken);
    } catch (err) {
      const message = errorMessage(err);
      toast.error(message);
      setSubmitting(false);
      if (message.includes("just taken")) onTaken();
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-5">
      <h2 className="font-display text-2xl font-light">Your details</h2>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} autoComplete="name" autoFocus />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} autoComplete="email" />
        <p className="text-xs text-muted-foreground">Your confirmation and calendar invite go here.</p>
      </div>
      {questions.map((q, i) => (
        <div key={q.label} className="space-y-2">
          <Label htmlFor={`q${i}`}>
            {q.label}
            {q.required ? "" : <span className="font-normal text-muted-foreground"> (optional)</span>}
          </Label>
          <Input id={`q${i}`} value={answers[i]} required={q.required} maxLength={1000} onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))} />
        </div>
      ))}
      <div className="space-y-2">
        <Label htmlFor="notes">
          Anything to share? <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={3} />
      </div>
      <Button type="submit" size="lg" className="w-full rounded-full" disabled={submitting}>
        {submitting && <Loader2 className="animate-spin" />}
        Confirm booking
      </Button>
    </form>
  );
}

function Confirmation({
  host,
  title,
  slot,
  durationMinutes,
  when,
  cancelToken,
}: {
  host: { name: string };
  title: string;
  slot: number;
  durationMinutes: number;
  when: string;
  cancelToken: string;
}) {
  function downloadInvite() {
    const ics = buildIcs({
      uid: cancelToken,
      start: slot,
      end: slot + durationMinutes * 60_000,
      title: `${title} with ${host.name}`,
      description: `Manage or cancel: ${window.location.origin}/b/${cancelToken}`,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "invite.ics" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col items-center py-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30">
        <Check className="size-6" />
      </span>
      <p className="eyebrow mt-6 text-primary">Confirmed</p>
      <h2 className="mt-3 font-display text-4xl font-light">You&apos;re booked.</h2>
      <p className="mt-3 max-w-sm text-muted-foreground">
        {title} with {host.name}
        <br />
        <span className="font-medium text-foreground">{when}</span>
      </p>
      <p className="mt-4 text-sm text-muted-foreground">A confirmation with the meeting details is on its way to your inbox.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="outline" className="rounded-full" onClick={downloadInvite}>
          <CalendarPlus /> Add to calendar
        </Button>
        <Button asChild variant="ghost" className="rounded-full">
          <Link href={`/b/${cancelToken}`}>Manage booking</Link>
        </Button>
      </div>
    </div>
  );
}
