import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const question = v.object({ label: v.string(), required: v.boolean() });

export default defineSchema({
  eventTypes: defineTable({
    userId: v.id("users"),
    title: v.string(),
    slug: v.string(), // unique per user: slotify.fun/<username>/<slug>
    description: v.optional(v.string()),
    durationMinutes: v.number(),
    location: v.optional(v.string()), // free text: video link, phone number or address
    color: v.string(),
    isActive: v.boolean(),
    questions: v.optional(v.array(question)), // extra booking-form questions (Pro)
    deletedAt: v.optional(v.number()), // soft delete: kept so past bookings still make sense
  }).index("by_user_slug", ["userId", "slug"]),

  bookings: defineTable({
    hostId: v.id("users"),
    eventTypeId: v.id("eventTypes"),
    // Snapshot of the event at booking time, so later edits don't rewrite history.
    title: v.string(),
    durationMinutes: v.number(),
    location: v.optional(v.string()),
    startAt: v.number(), // UTC ms
    endAt: v.number(),
    guestName: v.string(),
    guestEmail: v.string(),
    guestTimezone: v.string(),
    notes: v.optional(v.string()),
    answers: v.optional(v.array(v.object({ label: v.string(), value: v.string() }))),
    status: v.union(v.literal("confirmed"), v.literal("cancelled")),
    cancelToken: v.string(), // secret in the guest's email link; the only "login" guests have
    cancelledBy: v.optional(v.union(v.literal("host"), v.literal("guest"))),
    cancelReason: v.optional(v.string()),
  })
    .index("by_host_start", ["hostId", "startAt"])
    .index("by_eventType", ["eventTypeId"])
    .index("by_cancelToken", ["cancelToken"]),

  users: defineTable({
    clerkId: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    username: v.string(),
    timezone: v.string(),
    // Availability (edited in phase 4). One schedule per user.
    // ponytail: lives on the user doc; move to a `schedules` table if users ever need several.
    weeklyHours: v.array(v.object({ day: v.number(), start: v.string(), end: v.string() })),
    bufferMinutes: v.number(),
    minNoticeMinutes: v.number(),
    maxDaysAhead: v.number(),
    blockedDates: v.array(v.string()),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_username", ["username"]),
});
