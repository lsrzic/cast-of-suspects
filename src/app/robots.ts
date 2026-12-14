import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  const disallowed = ["/admin", "/api/", "/kit/", "/designs"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: disallowed },
      { userAgent: "GPTBot", allow: "/", disallow: disallowed },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: disallowed },
      { userAgent: "ChatGPT-User", allow: "/", disallow: disallowed },
      { userAgent: "PerplexityBot", allow: "/", disallow: disallowed },
      { userAgent: "ClaudeBot", allow: "/", disallow: disallowed },
      { userAgent: "Google-Extended", allow: "/", disallow: disallowed },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
