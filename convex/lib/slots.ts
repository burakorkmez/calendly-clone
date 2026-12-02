import { TZDate } from "@date-fns/tz";
import type { TimeRange } from "./availability";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export type SlotInput = {
  timezone: string; // host's IANA time zone
  weeklyHours: TimeRange[]; // wall-clock hours in the host's time zone
  blockedDates: string[]; // YYYY-MM-DD in the host's time zone
  bufferMinutes: number;
  minNoticeMinutes: number;
  maxDaysAhead: number;
  durationMinutes: number;
  busy: { start: number; end: number }[]; // existing bookings, UTC ms
  from: number; // UTC ms, inclusive
  to: number; // UTC ms, exclusive
  now: number; // UTC ms
};

/** How far apart slot start times are: every 15 min for short events, otherwise every 30. */
export function slotStep(durationMinutes: number) {
  return durationMinutes <= 15 ? 15 : 30;
}

/**
 * Bookable start times (UTC ms, ascending) between `from` and `to`.
 * Works in the host's time zone day by day, so daylight-saving changes shift
 * the UTC times but never the host's wall-clock hours.
 */
export function getSlots(input: SlotInput): number[] {
  const { timezone, durationMinutes, bufferMinutes } = input;
  const duration = durationMinutes * MINUTE;
  const buffer = bufferMinutes * MINUTE;
  const step = slotStep(durationMinutes) * MINUTE;
  const earliest = Math.max(input.from, input.now + input.minNoticeMinutes * MINUTE);
  const latest = Math.min(input.to, input.now + input.maxDaysAhead * DAY);
  if (earliest >= latest) return [];

  const blocked = new Set(input.blockedDates);
  const slots: number[] = [];

  // Walk host-local calendar days, starting the day before `earliest` to catch late-night ranges.
  const first = new TZDate(earliest - DAY, timezone);
  for (let i = 0; ; i++) {
    const day = new TZDate(first.getFullYear(), first.getMonth(), first.getDate() + i, 12, 0, timezone);
    if (day.getTime() - DAY > latest) break;
    if (blocked.has(isoDate(day))) continue;

    for (const range of input.weeklyHours) {
      if (range.day !== day.getDay()) continue;
      const windowStart = wallTime(day, range.start, timezone);
      const windowEnd = wallTime(day, range.end, timezone);

      for (let start = windowStart; start + duration <= windowEnd; start += step) {
        if (start < earliest || start >= latest) continue;
        const end = start + duration;
        const clashes = input.busy.some((b) => start < b.end + buffer && end > b.start - buffer);
        if (!clashes) slots.push(start);
      }
    }
  }

  return slots.sort((a, b) => a - b);
}

/** "09:30" on the given host-local day, as UTC ms. "24:00" rolls over to the next midnight. */
function wallTime(day: TZDate, time: string, timezone: string) {
  const [h, m] = time.split(":").map(Number);
  return new TZDate(day.getFullYear(), day.getMonth(), day.getDate(), h, m, timezone).getTime();
}

/** YYYY-MM-DD of a TZDate in its own time zone. */
export function isoDate(d: TZDate) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
