// Shared by the Convex functions and the event type form.

export const EVENT_COLORS = ["#9a5b5e", "#c98f86", "#b8865b", "#7d8a6a", "#6b7f99", "#8a6f9e"] as const;

export type EventTypeFields = {
  title: string;
  slug: string;
  description?: string;
  durationMinutes: number;
  location?: string;
  color: string;
  questions?: { label: string; required: boolean }[];
};

/** Returns an error message, or null when the fields are valid. */
export function eventTypeError(f: EventTypeFields): string | null {
  if (!f.title.trim()) return "Give the event a name.";
  if (f.title.length > 80) return "Keep the name under 80 characters.";
  if (!Number.isInteger(f.durationMinutes) || f.durationMinutes < 5 || f.durationMinutes > 480 || f.durationMinutes % 5 !== 0) {
    return "Duration must be between 5 minutes and 8 hours, in 5-minute steps.";
  }
  if ((f.description ?? "").length > 500) return "Keep the description under 500 characters.";
  if ((f.location ?? "").length > 200) return "Keep the location under 200 characters.";
  if (!(EVENT_COLORS as readonly string[]).includes(f.color)) return "Pick one of the colors.";
  const questions = f.questions ?? [];
  if (questions.length > 10) return "Use at most 10 questions.";
  if (questions.some((q) => q.label.length > 100)) return "Keep each question under 100 characters.";
  if (new Set(questions.map((q) => q.label.trim().toLowerCase())).size !== questions.length) return "Each question must be different.";
  return null;
}
