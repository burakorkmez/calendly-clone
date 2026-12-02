import { fetchQuery } from "convex/nextjs";
import { ArrowRight, CalendarX, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { HostAvatar, PublicShell } from "@/components/booking/public-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { formatDuration } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  await connection(); // fetchQuery is per-request data
  const { username } = await params;
  const data = await fetchQuery(api.public.profile, { username });
  if (!data) return { title: "Not found · Slotify" };
  const description = `Book time with ${data.host.name}.`;
  return { title: `${data.host.name} · Slotify`, description, openGraph: { title: data.host.name, description } };
}

export default function ProfilePage({ params }: PageProps<"/[username]">) {
  return (
    <Suspense fallback={<PublicShell branding={false}><Skeleton className="h-96 rounded-[2rem]" /></PublicShell>}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: { params: PageProps<"/[username]">["params"] }) {
  await connection();
  const { username } = await params;
  const data = await fetchQuery(api.public.profile, { username });
  if (!data) notFound();
  const { host, eventTypes } = data;

  return (
    <PublicShell branding={data.branding}>
      <div className="rounded-[2rem] border bg-card p-6 shadow-2xl shadow-black/10 sm:p-10">
        <div className="flex flex-col items-center text-center">
          <HostAvatar name={host.name} imageUrl={host.imageUrl} className="size-20" />
          <h1 className="mt-4 font-display text-4xl font-light">{host.name}</h1>
          <p className="mt-2 text-muted-foreground">Pick a meeting type to see open times.</p>
        </div>

        {eventTypes.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center text-muted-foreground">
            <CalendarX className="size-6" />
            <p className="mt-3">{host.name} isn&apos;t taking bookings right now.</p>
          </div>
        ) : (
          <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            {eventTypes.map((e) => (
              <Link
                key={e._id}
                href={`/${host.username}/${e.slug}`}
                className="group flex flex-col overflow-hidden rounded-[1.5rem] border bg-background transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="h-1.5" style={{ backgroundColor: e.color }} />
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-display text-2xl font-light">{e.title}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="size-3.5" /> {formatDuration(e.durationMinutes)}
                  </p>
                  {e.description && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{e.description}</p>}
                  <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-medium text-primary">
                    See times <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
