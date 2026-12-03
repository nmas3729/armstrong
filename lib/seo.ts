import type { Metadata } from "next";
import { siteContent } from "@/content/site";

function readSiteOrigin(): URL | null {
  const configuredOrigin = process.env.SITE_URL?.trim();
  if (!configuredOrigin) return null;

  const url = new URL(configuredOrigin);
  const isLocalHttp =
    process.env.NODE_ENV !== "production" &&
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(url.hostname);

  if (
    (url.protocol !== "https:" && !isLocalHttp) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  ) {
    throw new Error(
      "SITE_URL must be an HTTPS origin such as https://www.example.co.za.",
    );
  }

  return url;
}

export const siteOrigin = readSiteOrigin();

export function absoluteSiteUrl(path: string): string | undefined {
  return siteOrigin ? new URL(path, siteOrigin).toString() : undefined;
}

export const isIndexable =
  process.env.NODE_ENV === "production" &&
  Boolean(siteOrigin) &&
  process.env.VERCEL_ENV !== "preview" &&
  process.env.ROBOTS_NOINDEX?.toLowerCase() !== "true";

export const robotsMetadata: Metadata["robots"] = {
  index: isIndexable,
  follow: true,
  googleBot: {
    index: isIndexable,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords: string[];
  imageAlt: string;
};

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  imageAlt,
}: PageMetadataInput): Metadata {
  const canonical = absoluteSiteUrl(path);
  const socialImage = absoluteSiteUrl("/opengraph-image.png");

  return {
    title,
    description,
    keywords,
    robots: robotsMetadata,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      type: "website",
      title,
      description,
      siteName: siteContent.brandName,
      locale: "en_ZA",
      ...(canonical ? { url: canonical } : {}),
      ...(socialImage
        ? {
            images: [
              {
                url: socialImage,
                width: 1200,
                height: 630,
                alt: imageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(socialImage ? { images: [socialImage] } : {}),
    },
  };
}

export function getSiteStructuredData() {
  const organizationId = absoluteSiteUrl("/#organization");
  const websiteId = absoluteSiteUrl("/#website");
  const organization: Record<string, unknown> = {
    "@type": "Organization",
    name: siteContent.brandName,
    legalName: siteContent.brandName,
    description:
      "Manufacturing and branding for apparel, footwear, bags, blankets and textiles.",
    slogan: siteContent.tagline,
    identifier: {
      "@type": "PropertyValue",
      name: "Company registration number",
      value: siteContent.companyRegistrationNumber,
    },
    sameAs: [siteContent.facebookUrl],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: `+${siteContent.whatsapp.phoneNumber}`,
      contactType: "customer service",
      url: `https://wa.me/${siteContent.whatsapp.phoneNumber}`,
      availableLanguage: "English",
    },
  };

  if (organizationId && siteOrigin) {
    organization["@id"] = organizationId;
    organization["url"] = siteOrigin.toString();
    organization["logo"] = {
      "@type": "ImageObject",
      url: absoluteSiteUrl("/images/logo.jpg"),
    };
  }

  const graph: Record<string, unknown>[] = [organization];
  if (websiteId && siteOrigin) {
    graph.push({
      "@type": "WebSite",
      "@id": websiteId,
      url: siteOrigin.toString(),
      name: siteContent.brandName,
      publisher: { "@id": organizationId },
      inLanguage: "en-ZA",
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
