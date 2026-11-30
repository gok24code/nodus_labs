import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/technical", "/join", "/contributors", "/llms.txt", "/llms-full.txt", "/.well-known/webmcp.json"],
        disallow: ["/api/telemetry/", "/api/webhooks/"],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: ["/", "/technical", "/join", "/contributors", "/llms.txt", "/llms-full.txt", "/.well-known/webmcp.json"],
        disallow: ["/api/telemetry/", "/api/webhooks/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
