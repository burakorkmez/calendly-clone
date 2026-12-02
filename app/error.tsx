"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow text-primary">Something went wrong</p>
        <h1 className="mt-3 font-display text-4xl font-light">That didn&apos;t work.</h1>
        <p className="mt-3 text-muted-foreground">Please try again. If it keeps happening, reload the page.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button className="rounded-full" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
