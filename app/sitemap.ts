import type { MetadataRoute } from "next";

const site = process.env.NEXT_PUBLIC_APP_URL ?? "https://slotify.fun";

// Only the marketing page. Users' booking pages are reachable by link but not listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site, changeFrequency: "monthly", priority: 1 }];
}
