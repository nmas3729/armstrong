import type { MetadataRoute } from "next";
import { absoluteSiteUrl, isIndexable } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const sitemapUrl = isIndexable ? absoluteSiteUrl("/sitemap.xml") : undefined;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    ...(sitemapUrl ? { sitemap: sitemapUrl } : {}),
  };
}
