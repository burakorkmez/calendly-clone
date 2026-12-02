import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell, DashboardSkeleton } from "@/components/dashboard/shell";
import { Protected } from "@/components/protected";

export const metadata: Metadata = { title: "Dashboard · Slotify", robots: { index: false } };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Protected>
        <DashboardShell>{children}</DashboardShell>
      </Protected>
    </Suspense>
  );
}
