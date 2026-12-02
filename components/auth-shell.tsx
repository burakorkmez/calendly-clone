import Image from "next/image";
import { Suspense } from "react";
import { Logo } from "@/components/logo";

/** Split layout for sign-in / sign-up: lounge image on the left, Clerk form on the right. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="relative m-3 hidden overflow-hidden rounded-[2rem] text-white lg:block">
        <Image src="/images/lounge.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo tagline />
          <div>
            <p className="eyebrow text-white/80">Good meetings start</p>
            <p className="mt-3 font-display text-5xl font-extralight leading-tight">with good timing.</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-10 px-4 py-12">
        <Logo className="lg:hidden" />
        <Suspense>{children}</Suspense>
      </div>
    </div>
  );
}
