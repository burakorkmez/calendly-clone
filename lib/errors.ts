import { ConvexError } from "convex/values";

/** A message that's safe to show: our own ConvexError text, or a generic fallback. */
export function errorMessage(err: unknown) {
  return err instanceof ConvexError ? String(err.data) : "Something went wrong. Please try again.";
}
