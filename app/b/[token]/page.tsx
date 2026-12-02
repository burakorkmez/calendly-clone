import type { Metadata } from "next";
import { Suspense } from "react";
import { ManageBooking } from "@/components/booking/manage-booking";
import { PublicShell } from "@/components/booking/public-shell";
import { Skeleton } from "@/components/ui/skeleton";

// Private link from the guest's email: never index it.
export const metadata: Metadata = { title: "Your booking · Slotify", robots: { index: false, follow: false } };

export default function ManageBookingPage() {
  return (
    <PublicShell branding={false}>
      <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-xl rounded-[2rem]" />}>
        <ManageBooking />
      </Suspense>
    </PublicShell>
  );
}
