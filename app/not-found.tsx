import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for could not be found.",
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    title: "Page not found",
    description: "The page you are looking for could not be found.",
  },
  twitter: {
    card: "summary",
    title: "Page not found",
    description: "The page you are looking for could not be found.",
  },
};

export default function NotFound() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="service-page-main not-found-main">
        <p className="section-eyebrow">404 - Page not found</p>
        <h1 className="service-page-title">
          This page is not available.
        </h1>
        <p className="service-page-introduction">
          The link may be incorrect, or the page may have moved.
        </p>
        <Link className="service-page-cta" href="/">
          Return to the homepage
          <span aria-hidden="true">↗</span>
        </Link>
      </main>
    </div>
  );
}
