import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Icon + wordmark, without a link (for use inside other links). */
export function LogoMark({ className, tagline = false }: { className?: string; tagline?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      {/* Same file as the favicon (app/icon.svg) */}
      <Image src="/icon.svg" alt="" width={32} height={32} className="size-8 rounded-[9px] shadow-md shadow-black/20 transition-transform group-hover:scale-105" />
      <span className="flex flex-col">
        <span className="font-display text-lg font-light uppercase leading-none tracking-[0.4em]">Slotify</span>
        {tagline && <span className="mt-1.5 text-[9px] uppercase tracking-[0.45em] opacity-70">Time, well kept</span>}
      </span>
    </span>
  );
}

export function Logo({ className, tagline = false }: { className?: string; tagline?: boolean }) {
  return (
    <Link href="/" className={cn("group", className)}>
      <LogoMark tagline={tagline} />
    </Link>
  );
}
