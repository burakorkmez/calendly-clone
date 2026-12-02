import { ChevronDown, ChevronLeft, ChevronRight, Clock, Video } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

// Static illustration of the booking page. The real, data-driven picker is built in phase 6.
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FIRST_WEEKDAY = 1; // the month starts on a Tuesday
const DAYS_IN_MONTH = 31;
const SELECTED = 17;
const UNAVAILABLE = new Set([5, 6, 12, 13, 19, 20, 26, 27, 24, 25, 31]);
const SLOTS = ["9:00", "9:30", "10:30", "13:00", "15:30"];
const SELECTED_SLOT = "10:30";

export function BookingPreview() {
  return (
    <div className="relative mx-auto w-full max-w-3xl">
      {/* Calendar card */}
      <div className="rounded-[2rem] border border-white/40 bg-card/85 p-6 pb-12 shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-8 sm:pb-14 dark:border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display text-3xl font-light">December</span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-4 text-muted-foreground">
            <ChevronLeft className="size-4" />
            <ChevronRight className="size-4 text-foreground" />
          </div>
        </div>

        <div className="mt-6 grid gap-8 md:grid-cols-[1fr_auto]">
          <div className="grid grid-cols-7 gap-y-2 text-center text-sm">
            {WEEKDAYS.map((d) => (
              <span key={d} className="pb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {d}
              </span>
            ))}
            {Array.from({ length: FIRST_WEEKDAY }, (_, i) => (
              <span key={`pad-${i}`} />
            ))}
            {Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1).map((day) => (
              <span key={day} className="flex justify-center">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full tabular-nums sm:size-10",
                    day === SELECTED && "bg-primary text-primary-foreground shadow-lg shadow-primary/30",
                    day !== SELECTED && UNAVAILABLE.has(day) && "text-muted-foreground/50",
                    day !== SELECTED && !UNAVAILABLE.has(day) && "font-medium",
                  )}
                >
                  {day}
                </span>
              </span>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 border-border md:flex md:w-40 md:flex-col md:border-l md:pl-8">
            <p className="eyebrow col-span-3 mb-2 text-muted-foreground">Thu 17</p>
            {SLOTS.map((slot) => (
              <span
                key={slot}
                className={cn(
                  "rounded-full border px-4 py-2 text-center text-sm tabular-nums",
                  slot === SELECTED_SLOT ? "border-primary bg-accent text-accent-foreground" : "border-border",
                )}
              >
                {slot}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmed booking card, overlapping the calendar like the reference */}
      <div className="relative -mt-6 overflow-hidden rounded-[2rem] bg-ink p-6 text-ink-foreground shadow-2xl shadow-black/30 sm:mx-6 sm:p-8">
        <Image
          src="/images/lounge.jpg"
          alt=""
          width={880}
          height={1168}
          className="absolute inset-y-0 right-0 h-full w-3/5 object-cover object-[50%_35%] opacity-70 [mask-image:linear-gradient(to_right,transparent,black_60%)]"
        />
        <div className="relative">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow text-ink-foreground/70">Your booking</p>
            <span className="flex items-center gap-2 rounded-full border border-ink-foreground/25 bg-ink/60 px-3 py-1 text-[10px] uppercase tracking-[0.25em] backdrop-blur">
              <span className="size-2 rounded-full bg-[oklch(0.75_0.08_20)]" />
              Confirmed
            </span>
          </div>
          <h3 className="mt-5 font-display text-3xl font-light sm:text-4xl">Design review</h3>
          <p className="mt-1 text-ink-foreground/80">Thursday, 17 December · 10:30 – 11:00</p>
          <div className="mt-6 flex flex-wrap gap-6">
            <PreviewDetail icon={Clock} title="30 minutes" subtitle="Your time zone" />
            <PreviewDetail icon={Video} title="Video call" subtitle="Link in your email" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewDetail({ icon: Icon, title, subtitle }: { icon: typeof Clock; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-full border border-ink-foreground/30">
        <Icon className="size-4" />
      </span>
      <span className="text-sm leading-tight">
        {title}
        <span className="block text-xs text-ink-foreground/60">{subtitle}</span>
      </span>
    </div>
  );
}
