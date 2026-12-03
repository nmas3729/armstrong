# SEO audit

Audit date: 2026-12-03

## Scope and current state

- The project uses the Next.js App Router. `app/page.tsx` is the only public page; there is no `pages/` directory, service route, article route, sitemap, or custom `not-found.tsx`.
- The root layout supplies a single title and description, basic Open Graph and Twitter metadata, and Organization JSON-LD. It has no `metadataBase`, canonical URL, social image, title template, or page-level metadata.
- The production origin is not configured in the repository. A canonical URL, absolute sitemap URL, and stable entity IDs cannot be set accurately until the production domain is confirmed.
- `app/robots.ts` allows all crawlers but does not publish a sitemap URL. There are no private application routes to disallow. There is no preview/staging `noindex` guard.
- The homepage renders one H1, eight H2s, and two H3s. The five in-page navigation targets checked all exist. A scan of 117 content image/video URL literals found no missing local files.
- The content data contains 102 image alt values; 40 use generic category-and-number labels (for example, “Bag photo 1”). Image components otherwise provide alt text, dimensions or `fill`, responsive sizes, and mostly lazy loading. The navbar logo is decorative beside visible brand text and correctly uses empty alt text.
- Content is a single-page overview of manufacturing, apparel, footwear, bags, blankets/textiles, embroidery, dye sublimation, DTF printing, and branding. There are no dedicated service landing pages or editorial articles. Some service and photo copy is brief, and many examples are labelled generically.
- The existing Organization JSON-LD includes the registered company name, registration number, description, slogan, and Facebook profile, but lacks stable `@id`, URL, logo, and related WebSite/WebPage entities. No address, opening hours, or service area is stated. LocalBusiness markup would therefore risk inventing required facts.
- WhatsApp contact is present in site content. The site does not provide a production-domain value, separate telephone field, postal address, opening hours, or service area. No Search Console verification value or GA4 measurement ID is configured. A GTM container script is present; its container contents are not verifiable from this repository.
- Internal review/consent notes in `content/site.ts` are included in a client-side JavaScript chunk even though the UI does not use them. They should be removed from client-imported content.
- The page uses Next.js `Image`, descriptive sizes, and deferred video loading/posters. No LCP/INP/CLS field data or Lighthouse report is present, so Core Web Vitals cannot be claimed from source inspection alone. Third-party GTM, client-side photo interactions, a cursor effect, and motion effects merit runtime measurement.

## Checks performed

- Route and component inventory: App Router only; one public content route plus the generated robots route.
- Local media references: 117 checked, zero missing files.
- Internal section links: five checked, zero missing targets.
- Heading structure: one H1; nested section headings are present.
- Image alternatives: no missing content-data alt strings; generic alternatives are noted above.
- External production host, redirect chains, live HTTP statuses, Search Console state, and search-volume data cannot be verified from the repository. Search-engine web queries were blocked, so no search-volume estimates are asserted.

## Priority findings

1. Confirm the production origin; otherwise absolute canonical, Open Graph, sitemap, and schema URLs would be guesses.
2. Add unique, intent-specific metadata and an Open Graph image; use the confirmed origin as `metadataBase`.
3. Generate a sitemap for only canonical public routes and include it in robots.txt.
4. Add Organization, WebSite, and WebPage structured data with shared, accurate entity IDs. Do not emit LocalBusiness fields until address/service area details are verified.
5. Add a proper branded 404 page and make preview deployments non-indexable without blocking production.
6. Improve generic image alternatives and strengthen service-focused content without adding unsupported claims.
7. Remove unused internal review notes from client-imported content.
8. Add Search Console verification support and document deployment setup. Leave GA4 unconfigured until a measurement ID is supplied.
9. Create distinct service pages only from the services and product details already stated on the site; map keywords to those pages and avoid fabricated search volumes.
