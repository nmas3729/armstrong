import type { MetadataRoute } from "next";
import { servicePages } from "@/content/services";
import { absoluteSiteUrl, isIndexable } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable) return [];

  const homeUrl = absoluteSiteUrl("/");
  if (!homeUrl) return [];

  const serviceEntries: MetadataRoute.Sitemap = servicePages.flatMap(
    (service) => {
      const url = absoluteSiteUrl(`/services/${service.slug}`);
      return url
        ? [
            {
              url,
              changeFrequency: "monthly" as const,
              priority: 0.8,
            },
          ]
        : [];
    },
  );

  return [
    { url: homeUrl, changeFrequency: "monthly", priority: 1 },
    ...serviceEntries,
  ];
}
