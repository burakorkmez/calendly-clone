import { auth } from "@clerk/nextjs/server";

/**
 * Sends signed-out visitors to sign-in before rendering children.
 * Reads the request, so it must sit inside a <Suspense> boundary (Cache Components).
 * This is the page-level check Clerk recommends; Convex functions still check auth on every call.
 */
export async function Protected({ children }: { children: React.ReactNode }) {
  await auth.protect();
  return children;
}
