"use client";

import { UserButton } from "@clerk/nextjs";
import { CalendarCheck, CalendarClock, Clock, Settings } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthError } from "@/components/auth-error";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";

const NAV = [
  { href: "/dashboard", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/event-types", label: "Event types", icon: CalendarClock },
  { href: "/dashboard/availability", label: "Availability", icon: Clock },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, isAuthenticated, user } = useCurrentUser();

  // Signed in but no profile yet: finish onboarding first.
  useEffect(() => {
    if (!isLoading && isAuthenticated && !user) router.replace("/onboarding");
  }, [isLoading, isAuthenticated, user, router]);

  if (!isLoading && !isAuthenticated) {
    return (
      <main className="flex min-h-svh items-center justify-center px-4">
        <AuthError />
      </main>
    );
  }
  if (!user) return <DashboardSkeleton />;

  return (
    <SidebarProvider>
      <Sidebar variant="inset">
        <SidebarHeader className="px-3 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/icon.svg" alt="" width={28} height={28} className="size-7 rounded-[8px]" />
            <span className="font-display text-base font-light uppercase tracking-[0.35em]">Slotify</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV.map(({ href, label, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      asChild
                      isActive={href === "/dashboard" ? pathname === href : pathname.startsWith(href)}
                      tooltip={label}
                    >
                      <Link href={href}>
                        <Icon />
                        <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-3">
          <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/60 p-2">
            <UserButton />
            <div className="min-w-0 flex-1 text-sm leading-tight">
              <p className="truncate font-medium">{user.name ?? user.username}</p>
              <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
            </div>
            <ThemeToggle />
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4 md:hidden">
          <SidebarTrigger />
          <span className="font-display text-sm font-light uppercase tracking-[0.35em]">Slotify</span>
        </header>
        <div className="flex-1 p-4 sm:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex min-h-svh">
      <div className="hidden w-64 shrink-0 space-y-3 p-4 md:block">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="mt-6 h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="flex-1 space-y-4 p-4 sm:p-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-[1.75rem]" />
      </div>
    </div>
  );
}
