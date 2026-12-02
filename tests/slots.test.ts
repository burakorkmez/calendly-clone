import { describe, expect, test } from "vitest";
import { getSlots, type SlotInput } from "../convex/lib/slots";

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16);
const at = (s: string) => Date.parse(s);

// Istanbul is UTC+3 all year (no DST), which keeps the basic cases easy to read.
const base: SlotInput = {
  timezone: "Europe/Istanbul",
  weeklyHours: [{ day: 3, start: "09:00", end: "12:00" }], // Wednesdays 09:00–12:00 local = 06:00–09:00Z
  blockedDates: [],
  bufferMinutes: 0,
  minNoticeMinutes: 0,
  maxDaysAhead: 60,
  durationMinutes: 60,
  busy: [],
  from: at("2027-01-06T00:00Z"), // a Wednesday
  to: at("2027-01-07T00:00Z"),
  now: at("2027-01-01T00:00Z"),
};

describe("getSlots", () => {
  test("lists starts inside the host's hours, converted to UTC", () => {
    expect(getSlots(base).map(iso)).toEqual(["2027-01-06T06:00", "2027-01-06T06:30", "2027-01-06T07:00", "2027-01-06T07:30", "2027-01-06T08:00"]);
  });

  test("short events step every 15 minutes", () => {
    const slots = getSlots({ ...base, durationMinutes: 15 });
    expect(slots).toHaveLength(12);
    expect(iso(slots[1])).toBe("2027-01-06T06:15");
  });

  test("skips times that clash with a booking, including the buffer", () => {
    const busy = [{ start: at("2027-01-06T07:00Z"), end: at("2027-01-06T07:30Z") }];
    expect(getSlots({ ...base, busy }).map(iso)).toEqual(["2027-01-06T06:00", "2027-01-06T07:30", "2027-01-06T08:00"]);
    expect(getSlots({ ...base, busy, bufferMinutes: 15 }).map(iso)).toEqual(["2027-01-06T08:00"]);
  });

  test("respects minimum notice and how far ahead people can book", () => {
    const now = at("2027-01-06T06:10Z");
    expect(getSlots({ ...base, now, minNoticeMinutes: 60 }).map(iso)).toEqual(["2027-01-06T07:30", "2027-01-06T08:00"]);
    expect(getSlots({ ...base, now: at("2026-12-01T00:00Z"), maxDaysAhead: 30 })).toEqual([]);
  });

  test("skips days off (in the host's time zone) and days without hours", () => {
    expect(getSlots({ ...base, blockedDates: ["2027-01-06"] })).toEqual([]);
    expect(getSlots({ ...base, weeklyHours: [{ day: 4, start: "09:00", end: "12:00" }] })).toEqual([]);
  });

  test("keeps wall-clock hours across a DST change", () => {
    // New York springs forward on Sunday 2027-03-14. 09:00 local is 14:00Z before, 13:00Z after.
    const ny: SlotInput = {
      ...base,
      timezone: "America/New_York",
      weeklyHours: [6, 1].map((day) => ({ day, start: "09:00", end: "10:00" })), // Sat + Mon
      from: at("2027-03-13T00:00Z"),
      to: at("2027-03-16T00:00Z"),
      now: at("2027-03-01T00:00Z"),
    };
    expect(getSlots(ny).map(iso)).toEqual(["2027-03-13T14:00", "2027-03-15T13:00"]);
  });

  test("handles hours that run until midnight", () => {
    const late = { ...base, weeklyHours: [{ day: 3, start: "22:00", end: "24:00" }], from: at("2027-01-06T00:00Z"), to: at("2027-01-08T00:00Z") };
    expect(getSlots(late).map(iso)).toEqual(["2027-01-06T19:00", "2027-01-06T19:30", "2027-01-06T20:00"]);
  });
});
