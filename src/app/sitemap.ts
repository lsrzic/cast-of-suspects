import type { MetadataRoute } from "next";
import { ENGINES } from "@/lib/engines";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const lastModified = new Date("2026-12-14");
  return [
    { url: base, lastModified, changeFrequency: "weekly", priority: 1 },
    ...ENGINES.map((e) => ({
      url: `${base}/stories/${e.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${base}/terms`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/refunds`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
