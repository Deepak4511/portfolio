import { siteData } from "@/data/site";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteData.siteUrl}/sitemap.xml`,
  };
}
