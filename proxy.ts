import { clerkMiddleware } from "@clerk/nextjs/server";

// Only makes the Clerk session available to the app. Each protected page checks sign-in
// itself (see components/protected.tsx), as Clerk now recommends.
export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4)).*)",
    "/(api|trpc)(.*)",
  ],
};
