import Link from "next/link";
import { PublicShell } from "@/components/booking/public-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PublicShell branding={false}>
      <div className="mx-auto max-w-xl rounded-[2rem] border bg-card p-10 text-center shadow-2xl shadow-black/10">
        <p className="eyebrow text-primary">404</p>
        <h1 className="mt-3 font-display text-4xl font-light">Nothing booked here.</h1>
        <p className="mt-3 text-muted-foreground">This page doesn&apos;t exist, or the link has changed.</p>
        <Button asChild className="mt-8 rounded-full">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </PublicShell>
  );
}
