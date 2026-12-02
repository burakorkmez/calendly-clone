/** "30 min Intro Call!" -> "30-min-intro-call" */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/, "");
}

/** Returns an error message, or null when the slug is valid. */
export function slugError(slug: string): string | null {
  if (!slug) return "Add a URL for this event.";
  if (slug.length > 50) return "Keep the URL under 50 characters.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return "Use lowercase letters, numbers and single hyphens.";
  return null;
}
