import type { MetadataRoute } from "next";
import { ENGINES } from "@/lib/engines";

const base = process.env.SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    ...ENGINES.flatMap((e) => [
      { url: `${base}/stories/${e.id}`, changeFrequency: "monthly" as const, priority: 0.8 },
      { url: `${base}/stories/${e.id}/create`, changeFrequency: "monthly" as const, priority: 0.6 },
    ]),
    { url: `${base}/terms`, priority: 0.2 },
    { url: `${base}/privacy`, priority: 0.2 },
    { url: `${base}/refunds`, priority: 0.2 },
  ];
}
