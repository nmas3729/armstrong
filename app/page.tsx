import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CollectionPhotoCard from "@/components/CollectionPhotoCard";
import Navbar from "@/components/Navbar";
import OwnerMessage from "@/components/OwnerMessage";
import ProductionPhotos from "@/components/ProductionPhotos";
import VideoPlayer from "@/components/VideoPlayer";
import { siteContent } from "@/content/site";
import {
  absoluteSiteUrl,
  createPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";
import mediaManifest from "@/media-manifest.json";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "Custom Manufacturing & Branding",
    description:
      "Armstrong SVT provides bulk apparel, footwear, bags, blankets and textile manufacturing, with embroidery, dye-sublimation, DTF printing and product branding.",
    path: "/",
    keywords: [
      "bulk clothing manufacturing",
      "custom footwear",
      "corporate and promotional bags",
      "branded blankets and textiles",
      "embroidery and DTF printing",
    ],
    imageAlt: "Armstrong SVT custom manufacturing and branding",
  }),
  title: { absolute: "Armstrong SVT | Custom Manufacturing & Branding" },
};

function getHomeStructuredData() {
  const canonical = absoluteSiteUrl("/");
  const websiteId = absoluteSiteUrl("/#website");
  const organizationId = absoluteSiteUrl("/#organization");
  if (!canonical || !websiteId || !organizationId) return null;

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: "Armstrong SVT | Custom Manufacturing & Branding",
    description:
      "Armstrong SVT provides bulk apparel, footwear, bags, blankets and textile manufacturing, with embroidery, dye-sublimation, DTF printing and product branding.",
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
    inLanguage: "en-ZA",
  };
}

function getVideoPoster(source: string) {
  const cleanSource = source.split(/[?#]/, 1)[0] ?? source;
  const relativePath = cleanSource.startsWith("/media-optimized/")
    ? cleanSource.slice("/media-optimized/".length)
    : cleanSource.replace(/^\/+/, "");
  const posterPath = relativePath
    .replace(/\.(mp4|mov|webm|mkv)\.optimized\.mp4$/i, ".jpg")
    .replace(/\.(mp4|mov|webm|mkv)$/i, ".jpg");

  return `/media-optimized/posters/${posterPath}`;
}

function getVideoSource(source: string) {
  const decodedSource = decodeURIComponent(
    source.split(/[?#]/, 1)[0] ?? source,
  ).replace(/^\/+/, "");
  const media = mediaManifest.files.find(
    (file) => file.path === `public/${decodedSource}`,
  );

  return media?.outputPath
    ? `/${media.outputPath.replace(/^public\//, "")}`
    : source;
}

export default function Home() {
  const structuredData = getHomeStructuredData();

  return (
    <div className="site-shell" id="top">
      <Navbar />
      <main>
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-inner">
            <div className="hero-art" aria-hidden="true">
              <span className="hero-art-ring hero-art-ring-outer" />
              <span className="hero-art-ring hero-art-ring-inner" />
              <span className="hero-art-cross hero-art-cross-horizontal" />
              <span className="hero-art-cross hero-art-cross-vertical" />
              <span className="hero-art-monogram">
                {siteContent.hero.monogram}
              </span>
              <span className="hero-art-point hero-art-point-top" />
              <span className="hero-art-point hero-art-point-bottom" />
              <span className="hero-art-orbit hero-art-orbit-one" />
              <span className="hero-art-orbit hero-art-orbit-two" />
            </div>
            <div className="hero-copy">
              <h1 className="hero-title" id="hero-title">
                <span className="hero-title-line hero-title-line-one">
                  {siteContent.hero.title}
                </span>
                <span className="hero-title-line hero-title-line-two">
                  {siteContent.hero.introduction}
                </span>
              </h1>
              <div className="hero-bottom">
                <div className="hero-links">
                  <a className="hero-link hero-link-primary" href="#collections">
                    <span>{siteContent.hero.collectionLink}</span>
                    <span className="hero-link-arrow" aria-hidden="true">
                      ↘
                    </span>
                  </a>
                  <a className="hero-link hero-link-secondary" href="#story">
                    {siteContent.hero.storyLink}
                  </a>
                </div>
                <span className="hero-edition">{siteContent.hero.edition}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="tagline-marquee" aria-label={siteContent.tagline}>
          <div className="marquee-track" aria-hidden="true">
            <span className="marquee-group">
              <span>{siteContent.tagline}</span>
              <span className="marquee-separator">✳</span>
            </span>
          </div>
        </section>

        <section
          className="content-section production-section"
          aria-labelledby="production-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">{siteContent.production.eyebrow}</p>
              <h2 className="section-title" id="production-title">
                {siteContent.production.title}
              </h2>
            </div>
            <p className="section-introduction">
              {siteContent.production.introduction}
            </p>
          </div>

          <div className="production-grid">
            <ProductionPhotos groups={siteContent.production.photoGroups} />

            <figure className="production-video-card">
              <figcaption className="production-video-copy">
                <p className="section-eyebrow">
                  {siteContent.production.printing.label}
                </p>
                <p className="production-video-description">
                  {siteContent.production.printing.description}
                </p>
              </figcaption>
              <VideoPlayer
                className="production-video"
                source={getVideoSource(siteContent.production.printing.source)}
                poster={getVideoPoster(siteContent.production.printing.source)}
                label={siteContent.production.printing.description}
                imageSizes="(max-width: 700px) 92vw, 17rem"
              />
            </figure>
          </div>
        </section>

        <section
          className="content-section collection-section"
          id="collections"
          aria-labelledby="collection-title"
        >
          <div className="section-heading collection-heading">
            <div>
              <p className="section-eyebrow">{siteContent.collection.eyebrow}</p>
              <h2 className="section-title" id="collection-title">
                {siteContent.collection.title}
              </h2>
            </div>
            <p className="section-introduction">
              {siteContent.collection.introduction}
            </p>
          </div>

          <div className="category-grid">
            {siteContent.collection.categories.map((category) => {
              return (
                <CollectionPhotoCard
                  key={category.index}
                  photos={siteContent.collection[category.photos]}
                  title={category.title}
                  index={category.index}
                />
              );
            })}
          </div>
        </section>

        <section
          className="story-section"
          id="story"
          aria-labelledby="story-title"
        >
          <div className="story-inner">
            <p className="section-eyebrow">{siteContent.story.eyebrow}</p>
            <h2 className="story-title" id="story-title">
              {siteContent.story.title}
            </h2>
            {siteContent.story.paragraphs.map((paragraph) => (
              <p className="story-copy" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </div>
          <span className="story-mark" aria-hidden="true">
            {siteContent.story.watermark}
          </span>
        </section>

        <section
          className="content-section owner-message-section"
          aria-labelledby="owner-message-title"
        >
          <OwnerMessage
            title={siteContent.ownerMessage.title}
            paragraphs={siteContent.ownerMessage.paragraphs}
            signature={siteContent.ownerMessage.signature}
          />
        </section>

        <section
          className="content-section capabilities-section"
          id="capabilities"
          aria-labelledby="capabilities-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">
                {siteContent.capabilities.eyebrow}
              </p>
              <h2 className="section-title" id="capabilities-title">
                {siteContent.capabilities.title}
              </h2>
            </div>
            <p className="section-introduction">
              {siteContent.capabilities.introduction}
            </p>
          </div>
          <div className="capabilities-grid">
            {siteContent.capabilities.items.map((capability, index) => (
              <article className="capability-card" key={capability.title}>
                <span className="capability-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="capability-title">
                  <Link href={`/services/${capability.slug}`}>
                    {capability.title}
                  </Link>
                </h3>
                <ul className="capability-details">
                  {capability.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <Link
                  className="capability-service-link"
                  href={`/services/${capability.slug}`}
                >
                  Explore {capability.title.toLowerCase()}
                  <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section
          className="content-section showcase-section"
          id="showcase"
          aria-labelledby="showcase-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">{siteContent.showcase.eyebrow}</p>
              <h2 className="section-title" id="showcase-title">
                {siteContent.showcase.title}
              </h2>
            </div>
            <p className="section-introduction">
              {siteContent.showcase.introduction}
            </p>
          </div>

          <div className="showcase-grid">
            {siteContent.showcase.images.map((image) => (
              <figure
                className={`showcase-item ${image.shape}`}
                key={image.image}
              >
                <div className="showcase-image-wrap">
                  <Image
                    className="showcase-image"
                    src={image.image}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="(max-width: 700px) 92vw, 50vw"
                    loading="lazy"
                  />
                </div>
                <figcaption className="showcase-caption">
                  <span>{image.caption}</span>
                  <span aria-hidden="true">↗</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section
          className="content-section video-section"
          aria-labelledby="video-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">{siteContent.videos.eyebrow}</p>
              <h2 className="section-title" id="video-title">
                {siteContent.videos.title}
              </h2>
            </div>
            <p className="section-introduction">
              {siteContent.videos.introduction}
            </p>
          </div>

          <div className="video-grid">
            {siteContent.videos.items.map((video) => (
              <figure className="video-card" key={video.source}>
                <VideoPlayer
                  className="video-player"
                  source={getVideoSource(video.source)}
                  poster={getVideoPoster(video.source)}
                  label={video.label}
                  imageSizes="(max-width: 700px) 92vw, (max-width: 1100px) 30vw, 28vw"
                />
                <figcaption className="video-caption">{video.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section
          className="contact-section"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="contact-inner">
            <div className="contact-copy">
              <p className="section-eyebrow">{siteContent.contact.eyebrow}</p>
              <h2 className="contact-title" id="contact-title">
                {siteContent.contact.title}
              </h2>
              <p className="contact-description">
                {siteContent.contact.description}
              </p>
              <p className="contact-closing-line">
                {siteContent.contact.closingLine}
              </p>
            </div>
            <a
              className="contact-link"
              href={siteContent.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{siteContent.contact.linkLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(structuredData),
          }}
        />
      ) : null}

      <footer className="site-footer">
        <div className="footer-company">
          <a className="footer-brand" href="#top">
            {siteContent.brandName}
          </a>
          <p className="footer-registration">
            {siteContent.footer.registrationLabel}:{" "}
            {siteContent.companyRegistrationNumber}
          </p>
        </div>
        <p className="footer-credit">
          Design &amp; hosted by{" "}
          <a href="https://sihleb.co.za" target="_blank" rel="noopener noreferrer">
            SihleB Digital Studio
          </a>
        </p>
        <a className="footer-top-link" href="#top">
          {siteContent.footer.backToTop}
          <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </div>
  );
}
