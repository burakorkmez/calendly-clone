// One simple, table-based layout (what email clients render reliably), in the app's sand and rose colors.

type Row = { label: string; value: string };

export function emailHtml(opts: { eyebrow: string; heading: string; intro: string; rows: Row[]; button?: { label: string; url: string }; footer?: string }) {
  const rows = opts.rows
    .map(
      (r) => `<tr>
        <td style="padding:8px 0;color:#8c7f79;font-size:13px;width:110px;vertical-align:top">${esc(r.label)}</td>
        <td style="padding:8px 0;color:#2b2523;font-size:14px">${esc(r.value).replace(/\n/g, "<br>")}</td>
      </tr>`,
    )
    .join("");
  const button = opts.button
    ? `<a href="${esc(opts.button.url)}" style="display:inline-block;margin-top:24px;padding:12px 24px;border-radius:999px;background:#9a5b5e;color:#fff;text-decoration:none;font-size:14px">${esc(opts.button.label)}</a>`
    : "";

  return `<!doctype html><html><body style="margin:0;background:#f3ece7;font-family:Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fbf7f4;border-radius:24px;padding:36px">
      <tr><td>
        <p style="margin:0;font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#9a5b5e">${esc(opts.eyebrow)}</p>
        <h1 style="margin:12px 0 0;font-size:28px;font-weight:300;color:#2b2523">${esc(opts.heading)}</h1>
        <p style="margin:12px 0 20px;font-size:15px;line-height:1.5;color:#5c524e">${esc(opts.intro)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6dbd4">${rows}</table>
        ${button}
        ${opts.footer ? `<p style="margin:28px 0 0;font-size:12px;line-height:1.5;color:#8c7f79">${esc(opts.footer)}</p>` : ""}
      </td></tr>
    </table>
    <p style="margin:20px 0 0;font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#8c7f79">Slotify</p>
  </td></tr></table></body></html>`;
}

export function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** "Thursday, 17 December 2026, 10:30 – 11:00 (Europe/Istanbul)" */
export function formatRange(start: number, end: number, timezone: string) {
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(start);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit" });
  return `${day}, ${time.format(start)} – ${time.format(end)} (${timezone.replaceAll("_", " ")})`;
}
