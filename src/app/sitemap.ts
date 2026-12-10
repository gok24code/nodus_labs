import type { MetadataRoute } from "next";
import { getSiteUrl, NODUS_COMPILER_PAPER_URLS } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const paperEntries: MetadataRoute.Sitemap = Object.values(
    NODUS_COMPILER_PAPER_URLS
  ).map((paperPath) => ({
    url: `${siteUrl}${paperPath}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: paperPath.endsWith("_en.pdf") || paperPath.endsWith("nodus_documentary.pdf") ? 0.85 : 0.7,
  }));

  return [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/compiler`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    ...paperEntries,
    {
      url: `${siteUrl}/fpga`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/basaltium`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/join`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteUrl}/contributors`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/llms.txt`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
