import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookingWidgetLazy } from "@/components/booking/booking-widget-lazy";
import { PublicShell } from "@/components/booking/public-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { formatDuration } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/[username]/[slug]">): Promise<Metadata> {
  await connection(); // fetchQuery is per-request data
  const { username, slug } = await params;
  const data = await fetchQuery(api.public.eventType, { username, slug });
  if (!data) return { title: "Not found · Slotify" };
  const title = `${data.eventType.title} with ${data.host.name}`;
  const description = data.eventType.description ?? `Book a ${formatDuration(data.eventType.durationMinutes)} ${data.eventType.title} with ${data.host.name}.`;
  return { title: `${title} · Slotify`, description, openGraph: { title, description } };
}

export default function EventPage({ params }: PageProps<"/[username]/[slug]">) {
  return (
    <Suspense fallback={<PublicShell branding={false}><Skeleton className="h-[34rem] rounded-[2rem]" /></PublicShell>}>
      <Event params={params} />
    </Suspense>
  );
}

async function Event({ params }: { params: PageProps<"/[username]/[slug]">["params"] }) {
  await connection();
  const { username, slug } = await params;
  const data = await fetchQuery(api.public.eventType, { username, slug });
  if (!data) notFound();
  return (
    <PublicShell branding={data.branding}>
      <BookingWidgetLazy host={data.host} eventType={data.eventType} />
    </PublicShell>
  );
}
