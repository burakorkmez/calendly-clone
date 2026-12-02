import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/logo";

/** Layout for guest-facing pages: a short hero strip, the page card, and Free-plan branding. */
export function PublicShell({ children, branding = true }: { children: React.ReactNode; branding?: boolean }) {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="relative h-44 overflow-hidden sm:h-56">
        <Image src="/images/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[60%_45%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-background" />
      </div>
      <main className="relative mx-auto -mt-24 w-full max-w-5xl flex-1 px-4 pb-12 sm:-mt-32 sm:px-6">{children}</main>
      {branding && (
        <footer className="pb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-xs text-muted-foreground hover:text-foreground">
            Powered by <LogoMark className="scale-75 text-foreground" />
          </Link>
        </footer>
      )}
    </div>
  );
}

export function HostAvatar({ name, imageUrl, className = "size-12" }: { name: string; imageUrl?: string; className?: string }) {
  return imageUrl ? (
    <Image src={imageUrl} alt={name} width={96} height={96} className={`${className} rounded-full object-cover ring-2 ring-background`} />
  ) : (
    <span className={`${className} flex items-center justify-center rounded-full bg-accent font-display text-lg text-accent-foreground ring-2 ring-background`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
