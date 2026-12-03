import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { servicePages, type ServicePageContent } from "@/content/services";
import { siteContent } from "@/content/site";
import {
  absoluteSiteUrl,
  createPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

export function getServiceMetadata(service: ServicePageContent): Metadata {
  return createPageMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
    keywords: service.keywords,
    imageAlt: service.image.alt,
  });
}

function getServiceStructuredData(
  service: ServicePageContent,
) {
  const canonical = absoluteSiteUrl(`/services/${service.slug}`);
  const homeUrl = absoluteSiteUrl("/");
  const organizationId = absoluteSiteUrl("/#organization");
  const websiteId = absoluteSiteUrl("/#website");

  if (!canonical || !homeUrl || !organizationId || !websiteId) return null;

  const serviceId = `${canonical}#service`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": serviceId,
        name: service.title,
        serviceType: service.title,
        description: service.description,
        provider: { "@id": organizationId },
        url: canonical,
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: service.title,
        description: service.description,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": serviceId },
        inLanguage: "en-ZA",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: service.title,
            item: canonical,
          },
        ],
      },
    ],
  };
}

export default function ServiceLandingPage({
  service,
}: {
  service: ServicePageContent;
}) {
  const structuredData = getServiceStructuredData(service);
  const relatedServices = service.relatedSlugs
    .map((slug) => servicePages.find((item) => item.slug === slug))
    .filter((relatedService) => relatedService !== undefined);
  const enquiryMessage = `Hello ${siteContent.brandName}, I would like to enquire about ${service.title}. Thank you.`;
  const enquiryUrl = `https://wa.me/${siteContent.whatsapp.phoneNumber}?text=${encodeURIComponent(
    enquiryMessage,
  )}`;

  return (
    <div className="site-shell">
      <Navbar />
      <main className="service-page-main">
        <nav className="service-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{service.title}</span>
        </nav>

        <header className="service-page-hero">
          <div className="service-page-copy">
            <p className="section-eyebrow">Manufacturing capabilities</p>
            <h1 className="service-page-title">{service.title}</h1>
            <p className="service-page-introduction">
              {service.introduction}
            </p>
            <a
              className="service-page-cta"
              href={enquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enquire about this service
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          <Image
            className="service-page-image"
            src={service.image.src}
            alt={service.image.alt}
            width={service.image.width}
            height={service.image.height}
            sizes="(max-width: 760px) 92vw, (max-width: 1100px) 45vw, 560px"
            loading="eager"
          />
        </header>

        <section
          className="service-details-section"
          aria-labelledby="service-details-title"
        >
          <p className="section-eyebrow">What we offer</p>
          <h2 className="service-details-title" id="service-details-title">
            {service.detailHeading}
          </h2>
          <ul className="service-details-list">
            {service.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </section>

        <section
          className="service-related-section"
          aria-labelledby="related-services-title"
        >
          <p className="section-eyebrow">Explore more</p>
          <h2 className="service-details-title" id="related-services-title">
            Related manufacturing services
          </h2>
          <ul className="service-related-list">
            {relatedServices.map((relatedService) => (
              <li key={relatedService.slug}>
                <Link href={`/services/${relatedService.slug}`}>
                  {relatedService.title}
                  <span aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        {structuredData ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: serializeJsonLd(structuredData),
            }}
          />
        ) : null}
      </main>
      <footer className="site-footer">
        <div className="footer-company">
          <Link className="footer-brand" href="/">
            {siteContent.brandName}
          </Link>
          <p className="footer-registration">
            {siteContent.footer.registrationLabel}:{" "}
            {siteContent.companyRegistrationNumber}
          </p>
        </div>
        <Link className="footer-top-link" href="/#capabilities">
          All services
          <span aria-hidden="true">↑</span>
        </Link>
      </footer>
    </div>
  );
}
