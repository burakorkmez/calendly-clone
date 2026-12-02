import { expect, test } from "vitest";
import { availabilityError, type Availability } from "../convex/lib/availability";

const base: Availability = {
  timezone: "Europe/Istanbul",
  weeklyHours: [
    { day: 1, start: "09:00", end: "12:00" },
    { day: 1, start: "13:00", end: "17:00" },
    { day: 5, start: "20:00", end: "24:00" },
  ],
  bufferMinutes: 15,
  minNoticeMinutes: 240,
  maxDaysAhead: 60,
  blockedDates: ["2026-12-25"],
};

test("accepts valid availability, including split days and end of day", () => {
  expect(availabilityError(base)).toBeNull();
  expect(availabilityError({ ...base, weeklyHours: [] })).toBeNull();
});

test("rejects bad time ranges", () => {
  const withRange = (start: string, end: string, day = 2) => ({ ...base, weeklyHours: [{ day, start, end }] });
  expect(availabilityError(withRange("17:00", "09:00"))).toMatch(/end after/);
  expect(availabilityError(withRange("09:00", "09:00"))).toMatch(/end after/);
  expect(availabilityError(withRange("09:10", "10:00"))).toMatch(/15-minute/);
  expect(availabilityError(withRange("9:00", "10:00"))).toMatch(/15-minute/);
  expect(availabilityError(withRange("09:00", "10:00", 7))).toMatch(/day/);
});

test("rejects overlapping ranges on the same day only", () => {
  const overlap = [
    { day: 3, start: "09:00", end: "12:00" },
    { day: 3, start: "11:30", end: "14:00" },
  ];
  expect(availabilityError({ ...base, weeklyHours: overlap })).toMatch(/overlap/);
  // Touching ranges and the same hours on different days are fine.
  expect(availabilityError({ ...base, weeklyHours: [overlap[0], { day: 3, start: "12:00", end: "14:00" }] })).toBeNull();
  expect(availabilityError({ ...base, weeklyHours: [overlap[0], { ...overlap[1], day: 4 }] })).toBeNull();
});

test("rejects out-of-range rules and bad dates", () => {
  expect(availabilityError({ ...base, bufferMinutes: -5 })).toMatch(/Buffer/);
  expect(availabilityError({ ...base, maxDaysAhead: 0 })).toMatch(/days ahead/);
  expect(availabilityError({ ...base, blockedDates: ["2026-13-45"] })).toMatch(/valid date/);
});
