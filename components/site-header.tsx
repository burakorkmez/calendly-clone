import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

/** Transparent header that sits on top of the hero image. */
export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-40 text-white">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo tagline />
        <nav className="hidden items-center gap-8 text-[11px] uppercase tracking-[0.3em] text-white/80 md:flex">
          <Link href="#features" className="hover:text-white">Features</Link>
          <Link href="#pricing" className="hover:text-white">Pricing</Link>
          <Link href="#faq" className="hover:text-white">FAQ</Link>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle className="text-white hover:bg-white/15 hover:text-white" />
          <Suspense>
            <Show when="signed-out">
              <SignInButton>
                <Button variant="ghost" className="hidden text-white hover:bg-white/15 hover:text-white sm:inline-flex">
                  Sign in
                </Button>
              </SignInButton>
              <SignUpButton>
                <Button className="rounded-full bg-white/90 px-5 text-ink hover:bg-white">Get started</Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Button asChild className="rounded-full bg-white/90 px-5 text-ink hover:bg-white">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <UserButton />
            </Show>
          </Suspense>
        </div>
      </div>
    </header>
  );
}
