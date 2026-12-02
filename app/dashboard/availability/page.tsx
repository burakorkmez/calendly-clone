"use client";

import { format, parseISO, startOfToday } from "date-fns";
import { useMutation } from "convex/react";
import { Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { TimezoneSelect } from "@/components/timezone-select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { availabilityError, toMinutes, type Availability, type TimeRange } from "@/convex/lib/availability";
import { useCurrentUser } from "@/hooks/use-current-user";
import { errorMessage } from "@/lib/errors";

const DAYS = [1, 2, 3, 4, 5, 6, 0]; // Monday first
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Every 15 minutes, "00:00" … "24:00".
const TIMES = Array.from({ length: 97 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);
const timeLabel = (t: string) =>
  t === "24:00"
    ? "End of day"
    : new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(
        Date.UTC(2000, 0, 1, ...(t.split(":").map(Number) as [number, number])),
      );

const BUFFERS = [0, 5, 10, 15, 30, 45, 60, 90, 120];
const NOTICES = [0, 30, 60, 120, 240, 720, 1440, 2880, 10080];
const HORIZONS = [7, 14, 30, 60, 90, 180, 365];

export default function AvailabilityPage() {
  const { user } = useCurrentUser();
  return (
    <div className="mx-auto max-w-5xl pb-24">
      <PageHeader
        eyebrow="Availability"
        title="When you're free"
        description="People can only book inside these hours. Times are in your time zone."
      />
      {user ? <Editor key={user._id} user={user} /> : <Skeleton className="mt-8 h-[32rem] rounded-[1.75rem]" />}
    </div>
  );
}

function pick(user: Doc<"users">): Availability {
  const { timezone, weeklyHours, bufferMinutes, minNoticeMinutes, maxDaysAhead, blockedDates } = user;
  return { timezone, weeklyHours, bufferMinutes, minNoticeMinutes, maxDaysAhead, blockedDates };
}

function Editor({ user }: { user: Doc<"users"> }) {
  const save = useMutation(api.users.updateAvailability);
  const [a, setA] = useState<Availability>(() => pick(user));
  const [saving, setSaving] = useState(false);

  const saved = pick(user); // updates live after a save, so the bar hides itself
  const dirty = JSON.stringify(a) !== JSON.stringify(saved);
  const error = availabilityError(a);
  const set = (patch: Partial<Availability>) => setA((prev) => ({ ...prev, ...patch }));

  function setDayRanges(day: number, ranges: TimeRange[]) {
    set({ weeklyHours: [...a.weeklyHours.filter((r) => r.day !== day), ...ranges] });
  }

  async function onSave() {
    setSaving(true);
    try {
      await save(a);
      toast.success("Availability saved");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      {/* Weekly hours */}
      <section className="rounded-[1.75rem] border bg-card p-6 sm:p-8">
        <h2 className="font-display text-2xl font-light">Weekly hours</h2>
        <div className="mt-6 divide-y">
          {DAYS.map((day) => (
            <DayRow
              key={day}
              day={day}
              ranges={a.weeklyHours.filter((r) => r.day === day).sort((x, y) => toMinutes(x.start) - toMinutes(y.start))}
              onChange={(ranges) => setDayRanges(day, ranges)}
            />
          ))}
        </div>
      </section>

      <div className="space-y-6">
        {/* Time zone + rules */}
        <section className="space-y-5 rounded-[1.75rem] border bg-card p-6">
          <h2 className="font-display text-2xl font-light">Rules</h2>
          <Rule label="Time zone" htmlFor="tz">
            <TimezoneSelect id="tz" value={a.timezone} onChange={(timezone) => set({ timezone })} />
          </Rule>
          <Rule label="Buffer between meetings" htmlFor="buffer">
            <NumberSelect id="buffer" value={a.bufferMinutes} options={BUFFERS} label={(m) => (m ? `${m} minutes` : "No buffer")} onChange={(bufferMinutes) => set({ bufferMinutes })} />
          </Rule>
          <Rule label="Minimum notice" htmlFor="notice">
            <NumberSelect id="notice" value={a.minNoticeMinutes} options={NOTICES} label={noticeLabel} onChange={(minNoticeMinutes) => set({ minNoticeMinutes })} />
          </Rule>
          <Rule label="Bookable up to" htmlFor="horizon">
            <NumberSelect id="horizon" value={a.maxDaysAhead} options={HORIZONS} label={(d) => `${d} days ahead`} onChange={(maxDaysAhead) => set({ maxDaysAhead })} />
          </Rule>
        </section>

        {/* Days off */}
        <section className="rounded-[1.75rem] border bg-card p-6">
          <h2 className="font-display text-2xl font-light">Days off</h2>
          <p className="mt-1 text-sm text-muted-foreground">Pick dates when you can&apos;t be booked.</p>
          <Calendar
            mode="multiple"
            selected={a.blockedDates.map((d) => parseISO(d))}
            onSelect={(dates) => set({ blockedDates: (dates ?? []).map((d) => format(d, "yyyy-MM-dd")).sort() })}
            disabled={{ before: startOfToday() }}
            className="mx-auto mt-4 rounded-2xl"
          />
          {a.blockedDates.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {a.blockedDates.map((d) => (
                <span key={d} className="flex items-center gap-1 rounded-full bg-accent py-1 pr-1 pl-3 text-xs text-accent-foreground">
                  {format(parseISO(d), "EEE d MMM yyyy")}
                  <button
                    type="button"
                    aria-label={`Remove ${d}`}
                    onClick={() => set({ blockedDates: a.blockedDates.filter((x) => x !== d) })}
                    className="rounded-full p-0.5 hover:bg-background/50"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Save bar: only while there are unsaved changes */}
      {dirty && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-full border bg-ink px-5 py-3 text-ink-foreground shadow-2xl lg:col-span-2">
          <p className="text-sm">{error ?? "You have unsaved changes."}</p>
          <div className="flex gap-2">
            <Button variant="ghost" className="rounded-full text-ink-foreground hover:bg-white/10 hover:text-ink-foreground" onClick={() => setA(saved)}>
              Discard
            </Button>
            <Button className="rounded-full bg-ink-foreground text-ink hover:bg-ink-foreground/90" onClick={onSave} disabled={saving || Boolean(error)}>
              {saving && <Loader2 className="animate-spin" />}
              Save changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function DayRow({ day, ranges, onChange }: { day: number; ranges: TimeRange[]; onChange: (ranges: TimeRange[]) => void }) {
  const on = ranges.length > 0;
  const last = ranges.at(-1);
  const canAdd = !last || toMinutes(last.end) < 24 * 60;

  function addRange() {
    if (!last) return onChange([{ day, start: "09:00", end: "17:00" }]);
    const start = toMinutes(last.end);
    const end = Math.min(start + 60, 24 * 60);
    onChange([...ranges, { day, start: TIMES[start / 15], end: TIMES[end / 15] }]);
  }

  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
      <label className="flex w-40 shrink-0 items-center gap-3 pt-1.5">
        <Switch checked={on} onCheckedChange={(v) => onChange(v ? [{ day, start: "09:00", end: "17:00" }] : [])} />
        <span className="font-medium">{DAY_NAMES[day]}</span>
      </label>

      {on ? (
        <div className="flex-1 space-y-2">
          {ranges.map((r, i) => (
            <div key={i} className="flex items-center gap-2">
              <TimeSelect value={r.start} options={TIMES.slice(0, -1)} onChange={(start) => onChange(ranges.map((x, j) => (j === i ? { ...x, start } : x)))} label={`${DAY_NAMES[day]} start time`} />
              <span className="text-muted-foreground">–</span>
              <TimeSelect value={r.end} options={TIMES.slice(1)} onChange={(end) => onChange(ranges.map((x, j) => (j === i ? { ...x, end } : x)))} label={`${DAY_NAMES[day]} end time`} />
              <Button variant="ghost" size="icon" aria-label="Remove time range" onClick={() => onChange(ranges.filter((_, j) => j !== i))}>
                <X />
              </Button>
              {i === ranges.length - 1 && canAdd && (
                <Button variant="ghost" size="icon" aria-label="Add time range" onClick={addRange}>
                  <Plus />
                </Button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="pt-1.5 text-sm text-muted-foreground">Unavailable</p>
      )}
    </div>
  );
}

function TimeSelect({ value, options, onChange, label }: { value: string; options: string[]; onChange: (t: string) => void; label: string }) {
  return (
    <NativeSelect value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="w-32">
      {options.map((t) => (
        <NativeSelectOption key={t} value={t}>
          {timeLabel(t)}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

function NumberSelect({ id, value, options, label, onChange }: { id: string; value: number; options: number[]; label: (n: number) => string; onChange: (n: number) => void }) {
  const all = options.includes(value) ? options : [...options, value].sort((x, y) => x - y);
  return (
    <NativeSelect id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full">
      {all.map((n) => (
        <NativeSelectOption key={n} value={n}>
          {label(n)}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

function Rule({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

function noticeLabel(m: number) {
  if (!m) return "No minimum";
  if (m < 60) return `${m} minutes`;
  if (m < 1440) return `${m / 60} hour${m === 60 ? "" : "s"}`;
  if (m < 10080) return `${m / 1440} day${m === 1440 ? "" : "s"}`;
  return "1 week";
}
