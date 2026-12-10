# SEO implementation

## Implemented

- Added page-specific titles, descriptions, canonical URLs, keywords, Open
  Graph metadata, and large Twitter/X cards for the homepage and five service
  pages.
- Added a reusable metadata helper and site-wide title template, `metadataBase`,
  South African English locale, and optional Search Console HTML verification.
- Added a generated 1200 x 630 Open Graph image.
- Added five service landing pages based on the existing product and capability
  copy. Homepage capability cards, navigation, related-service links, and
  breadcrumbs connect the pages.
- Improved the 40 generic collection-image alternatives after visually
  reviewing those images. Existing meaningful alternatives and the decorative
  logo's empty alternative remain intact.
- Added Organization, WebSite, homepage WebPage, Service, and BreadcrumbList
  JSON-LD with shared entity IDs when the canonical origin is configured.
  Organization details use existing company information and verified public
  contact/social links.
- Added `app/sitemap.ts`, a sitemap reference in `robots.txt` for an indexable
  production deployment, and a branded 404 page.
- Removed unused internal media-permission review notes from content imported
  into client-side components.
- Kept video loading deferred and current image rendering through `next/image`.

## Deployment configuration

Configure these values in the production build and runtime environment:

| Variable | Required | Purpose |
| --- | --- | --- |
| `SITE_URL` | Optional override | The public HTTPS origin only, e.g. `https://armstrongsvt.co.za` (no path or query). Defaults to the Armstrong SVT canonical domain and enables canonicals, `metadataBase`, absolute schema IDs, social image URLs, and sitemap entries. |
| `ROBOTS_NOINDEX` | Optional | Set to `true` for non-production environments that must not be indexed. |
| `GOOGLE_SITE_VERIFICATION` | Optional | The token value for Search Console's HTML-tag verification (not the whole `<meta>` tag). |

The site defaults to `https://armstrongsvt.co.za`. `SITE_URL` can override
that origin for a separate deployment, but it must match the final canonical
host. Development, Vercel Preview deployments, and builds with
`ROBOTS_NOINDEX=true` emit `noindex,follow`; production builds emit indexable
metadata and a populated sitemap. Crawling is not disallowed in `robots.txt`,
so a crawler can read the `noindex` directive.

`SITE_URL` must match the final canonical host and use HTTPS. The application
currently uses the default no-trailing-slash route convention. Canonical URLs
exclude query parameters.

## Verified facts and deliberate omissions

- The site presents a registered company name, company registration number,
  WhatsApp contact, and Facebook profile. These are used where relevant.
- No production domain was provided, so this implementation does not invent
  canonical URLs or stable production entity IDs.
- No verified public address, operating hours, or service area was provided.
  LocalBusiness markup and location-targeted copy are therefore not emitted.
- No GA4 measurement ID was provided. The existing GTM snippet remains, but
  its container configuration and analytics tags cannot be verified in source.
- No redirect change was needed based on the repository route inventory. Live
  redirect chains and HTTP status codes require the deployed domain.
- No Core Web Vitals field data or Lighthouse run was available. Source-level
  image/video behavior is improved, but LCP, INP, CLS, and real-user performance
  remain to be measured after deployment.

## Remaining launch checks

1. Verify the canonical domain and build the production site.
2. Confirm canonical tags, `noindex` removal, sitemap, robots, and JSON-LD on
   the live domain.
3. Configure Search Console and submit `/sitemap.xml`.
4. Confirm service areas and business location before implementing LocalBusiness
   schema or location pages.
5. Measure Core Web Vitals and validate the GTM container with live tooling.
