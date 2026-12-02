import { SignOutButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

/** Shown when Clerk says you're signed in but Convex can't verify the session. */
export function AuthError() {
  return (
    <div className="max-w-sm text-center">
      <h1 className="font-display text-3xl font-light">We couldn&apos;t load your account</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Your sign-in worked, but our server couldn&apos;t confirm it. Try signing out and in again.
      </p>
      <SignOutButton redirectUrl="/sign-in">
        <Button className="mt-6 rounded-full">Sign out</Button>
      </SignOutButton>
    </div>
  );
}
