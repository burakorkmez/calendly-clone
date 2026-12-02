import { Resend } from "@convex-dev/resend";
import { v } from "convex/values";
import { Resend as ResendSdk } from "resend";
import { components, internal } from "./_generated/api";
import { internalAction, internalQuery } from "./_generated/server";
import { emailHtml, formatRange } from "./lib/emailTemplate";
import { buildIcs } from "./lib/ics";

// testMode would only deliver to Resend's test inboxes; Resend itself still limits an
// unverified domain to your own address, which is the safety net while setting up.
export const resend = new Resend(components.resend, { testMode: false });

const siteUrl = () => process.env.SITE_URL ?? "https://slotify.fun";
const from = () => process.env.EMAIL_FROM ?? "Slotify <onboarding@resend.dev>";

export const details = internalQuery({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, { bookingId }) => {
    const booking = await ctx.db.get(bookingId);
    const host = booking && (await ctx.db.get(booking.hostId));
    return booking && host ? { booking, host } : null;
  },
});

type Message = { to: string; replyTo?: string; subject: string; html: string; ics?: string };

/** Sends the guest and host emails for a new or cancelled booking. Scheduled from mutations. */
export const sendForBooking = internalAction({
  args: { bookingId: v.id("bookings"), kind: v.union(v.literal("confirmed"), v.literal("cancelled")) },
  handler: async (ctx, { bookingId, kind }) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return console.warn("RESEND_API_KEY is not set, so booking emails were skipped.");
    const data = await ctx.runQuery(internal.emails.details, { bookingId });
    if (!data) return;
    const { booking: b, host } = data;
    const hostName = host.name ?? host.username;
    const manageUrl = `${siteUrl()}/b/${b.cancelToken}`;
    const ics = buildIcs({
      uid: b._id,
      start: b.startAt,
      end: b.endAt,
      title: `${b.title} with ${hostName}`,
      description: `Manage or cancel: ${manageUrl}`,
      location: b.location,
      cancelled: kind === "cancelled",
    });
    const extra = [
      ...(b.notes ? [{ label: "Notes", value: b.notes }] : []),
      ...(b.answers ?? []).map((a) => ({ label: a.label, value: a.value })),
    ];

    const messages: Message[] = [];
    if (kind === "confirmed") {
      messages.push({
        to: b.guestEmail,
        replyTo: host.email,
        subject: `Confirmed: ${b.title} with ${hostName}`,
        ics,
        html: emailHtml({
          eyebrow: "Booking confirmed",
          heading: "You're booked.",
          intro: `Your ${b.title} with ${hostName} is confirmed. The calendar invite is attached.`,
          rows: [
            { label: "When", value: formatRange(b.startAt, b.endAt, b.guestTimezone) },
            { label: "With", value: hostName },
            { label: "Where", value: b.location ?? `${hostName} will share the details.` },
            ...extra,
          ],
          button: { label: "Manage booking", url: manageUrl },
          footer: "Can't make it? Use the button above to cancel, so the time opens up for someone else.",
        }),
      });
      if (host.email) {
        messages.push({
          to: host.email,
          replyTo: b.guestEmail,
          subject: `New booking: ${b.guestName} · ${b.title}`,
          html: emailHtml({
            eyebrow: "New booking",
            heading: `${b.guestName} booked you.`,
            intro: `A new ${b.title} was added to your Slotify calendar.`,
            rows: [
              { label: "When", value: formatRange(b.startAt, b.endAt, host.timezone) },
              { label: "Guest", value: `${b.guestName} (${b.guestEmail})` },
              ...extra,
            ],
            button: { label: "Open dashboard", url: `${siteUrl()}/dashboard` },
          }),
        });
      }
    } else {
      const by = b.cancelledBy === "host" ? hostName : b.guestName;
      const reason = b.cancelReason ? [{ label: "Reason", value: b.cancelReason }] : [];
      messages.push({
        to: b.guestEmail,
        replyTo: host.email,
        subject: `Cancelled: ${b.title} with ${hostName}`,
        ics,
        html: emailHtml({
          eyebrow: "Booking cancelled",
          heading: "This meeting is off.",
          intro: `${by} cancelled your ${b.title}.`,
          rows: [{ label: "Was", value: formatRange(b.startAt, b.endAt, b.guestTimezone) }, ...reason],
          button: { label: "Book another time", url: `${siteUrl()}/${host.username}` },
        }),
      });
      if (host.email) {
        messages.push({
          to: host.email,
          replyTo: b.guestEmail,
          subject: `Cancelled: ${b.guestName} · ${b.title}`,
          html: emailHtml({
            eyebrow: "Booking cancelled",
            heading: "A meeting was cancelled.",
            intro: `${by} cancelled the ${b.title} with ${b.guestName}. The time is open again.`,
            rows: [{ label: "Was", value: formatRange(b.startAt, b.endAt, host.timezone) }, ...reason],
            button: { label: "Open dashboard", url: `${siteUrl()}/dashboard` },
          }),
        });
      }
    }

    const sdk = new ResendSdk(apiKey);
    for (const m of messages) {
      // sendEmailManually (not the batch API) because batch sending doesn't support attachments.
      await resend.sendEmailManually(ctx, { from: from(), to: m.to, subject: m.subject }, async (emailId) => {
        const { data: sent, error } = await sdk.emails.send({
          from: from(),
          to: m.to,
          replyTo: m.replyTo,
          subject: m.subject,
          html: m.html,
          attachments: m.ics ? [{ filename: "invite.ics", content: base64(m.ics), contentType: "text/calendar" }] : undefined,
          headers: { "Idempotency-Key": emailId },
        });
        if (error || !sent) throw new Error(`Email to ${m.to} failed: ${error?.message}`);
        return sent.id;
      });
    }
  },
});

/** UTF-8 safe base64 (btoa alone breaks on non-Latin characters like "ö"). */
function base64(text: string) {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}
