import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import CursorGlow from "@/components/CursorGlow";
import WhatsAppButton from "@/components/WhatsAppButton";
import { siteContent } from "@/content/site";
import {
  absoluteSiteUrl,
  getSiteStructuredData,
  robotsMetadata,
  serializeJsonLd,
  siteOrigin,
} from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteTitle = "Armstrong SVT | Custom Manufacturing & Branding";
const siteDescription =
  "Armstrong SVT provides bulk apparel, footwear, bags, blankets and textile manufacturing, with embroidery, dye-sublimation, DTF printing and product branding.";
const homeCanonical = absoluteSiteUrl("/");
const socialImage = absoluteSiteUrl("/opengraph-image.png");

export const metadata: Metadata = {
  metadataBase: siteOrigin ?? undefined,
  title: {
    default: siteTitle,
    template: "%s | Armstrong SVT",
  },
  description: siteDescription,
  robots: robotsMetadata,
  ...(homeCanonical
    ? { alternates: { canonical: homeCanonical } }
    : {}),
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    title: siteTitle,
    description: siteDescription,
    siteName: siteContent.brandName,
    locale: "en_ZA",
    ...(homeCanonical
      ? { url: homeCanonical }
      : {}),
    ...(socialImage
      ? {
          images: [
            {
              url: socialImage,
              width: 1200,
              height: 630,
              alt: "Armstrong SVT custom manufacturing and branding",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    ...(socialImage
      ? { images: [socialImage] }
      : {}),
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1F3A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-ZA"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="google-tag-manager-init" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-W8FV2M63"
          strategy="afterInteractive"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(getSiteStructuredData()),
          }}
        />
        <CursorGlow />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
