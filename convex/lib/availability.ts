// Shared by the Convex mutation and the availability editor.

export type TimeRange = { day: number; start: string; end: string }; // day: 0 = Sunday … 6 = Saturday

export type Availability = {
  timezone: string;
  weeklyHours: TimeRange[];
  bufferMinutes: number;
  minNoticeMinutes: number;
  maxDaysAhead: number;
  blockedDates: string[]; // YYYY-MM-DD, in the host's time zone
};

/** "09:30" -> 570. Times are on a 15-minute grid; "24:00" means end of day. */
export function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

const TIME = /^([01]\d|2[0-3]):(00|15|30|45)$|^24:00$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Returns an error message, or null when the availability is valid. */
export function availabilityError(a: Availability): string | null {
  for (const r of a.weeklyHours) {
    if (!Number.isInteger(r.day) || r.day < 0 || r.day > 6) return "Unknown day of the week.";
    if (!TIME.test(r.start) || !TIME.test(r.end)) return "Times must be on a 15-minute step.";
    if (toMinutes(r.start) >= toMinutes(r.end)) return "Each time range must end after it starts.";
  }
  for (let day = 0; day < 7; day++) {
    const ranges = a.weeklyHours.filter((r) => r.day === day).sort((x, y) => toMinutes(x.start) - toMinutes(y.start));
    if (ranges.length > 6) return "Use at most 6 time ranges per day.";
    for (let i = 1; i < ranges.length; i++) {
      if (toMinutes(ranges[i].start) < toMinutes(ranges[i - 1].end)) return "Time ranges on the same day can't overlap.";
    }
  }
  if (!inRange(a.bufferMinutes, 0, 120)) return "Buffer must be between 0 and 120 minutes.";
  if (!inRange(a.minNoticeMinutes, 0, 14 * 24 * 60)) return "Minimum notice can be at most 14 days.";
  if (!inRange(a.maxDaysAhead, 1, 365)) return "Bookings can open between 1 and 365 days ahead.";
  if (a.blockedDates.length > 366) return "Too many days off.";
  if (a.blockedDates.some((d) => !DATE.test(d) || Number.isNaN(Date.parse(d)))) return "One of the days off isn't a valid date.";
  return null;
}

function inRange(n: number, min: number, max: number) {
  return Number.isInteger(n) && n >= min && n <= max;
}
