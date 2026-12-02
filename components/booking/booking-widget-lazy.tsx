"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Browser-only: it depends on the guest's time zone and today's date, which the server can't know.
export const BookingWidgetLazy = dynamic(() => import("./booking-widget").then((m) => m.BookingWidget), {
  ssr: false,
  loading: () => <Skeleton className="h-[34rem] rounded-[2rem]" />,
});
