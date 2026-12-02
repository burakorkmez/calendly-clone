// Minimal iCalendar (RFC 5545) invite. Calendar apps show it as an event card with "Add to calendar".

type Invite = {
  uid: string;
  start: number; // UTC ms
  end: number;
  title: string;
  description?: string;
  location?: string;
  cancelled?: boolean; // sends METHOD:CANCEL so calendars remove the event
};

export function buildIcs(i: Invite) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Slotify//Bookings//EN",
    "CALSCALE:GREGORIAN",
    `METHOD:${i.cancelled ? "CANCEL" : "PUBLISH"}`,
    "BEGIN:VEVENT",
    `UID:${i.uid}@slotify`,
    `SEQUENCE:${i.cancelled ? 1 : 0}`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(i.start)}`,
    `DTEND:${stamp(i.end)}`,
    `SUMMARY:${escape(i.title)}`,
    i.description && `DESCRIPTION:${escape(i.description)}`,
    i.location && `LOCATION:${escape(i.location)}`,
    `STATUS:${i.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean) as string[];
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** 1700000000000 -> "20231114T221320Z" */
function stamp(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escape(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 characters continue on the next line, indented by one space. */
function fold(line: string) {
  const parts: string[] = [];
  for (let i = 0; i < line.length; i += 74) parts.push(line.slice(i, i + 74));
  return parts.join("\r\n ");
}
