"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

/**
 * The signed-in user's Slotify profile.
 * - isLoading: Convex is still checking the Clerk session or fetching the profile
 * - user === null: signed in, but onboarding isn't done yet
 * - isAuthenticated false after loading: Clerk is signed in but Convex rejected the token
 *   (usually the Convex integration in Clerk or CLERK_JWT_ISSUER_DOMAIN is misconfigured)
 */
export function useCurrentUser() {
  const { isLoading: authLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.current, isAuthenticated ? {} : "skip");
  return {
    isLoading: authLoading || (isAuthenticated && user === undefined),
    isAuthenticated,
    user: user ?? null,
  };
}
