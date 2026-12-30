import { siteData } from "@/data/site";

export default function sitemap() {
  return [
    {
      url: siteData.siteUrl,
      lastModified: new Date("2026-12-28"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
