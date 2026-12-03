# Google Search Console setup

Search Console cannot be fully connected until the final production domain is
known and verified.

## 1. Configure the production origin

Set `SITE_URL` in the production build and runtime environment to the canonical
HTTPS origin, for example `https://www.example.co.za`. Do not include a path,
query string, credentials, or trailing route. Rebuild and deploy with this
value. Until then, the application deliberately sends `noindex,follow` and
does not publish absolute sitemap URLs.

Do not use a preview URL as the production origin. Vercel Preview deployments
are set to `noindex`; use `ROBOTS_NOINDEX=true` for other staging deployments.

## 2. Verify site ownership

1. In Google Search Console, add the production property.
2. Prefer a **Domain property** and verify it with the DNS TXT record Google
   provides. Enter the exact record at the domain's DNS provider.
3. If using a **URL-prefix property** with HTML-tag verification instead, set
   `GOOGLE_SITE_VERIFICATION` to the token value from Google, deploy it, and
   then select **Verify**. The app adds the token through Next.js metadata.
4. Keep DNS or verification values in the hosting/DNS provider; do not commit
   private account credentials or secrets.

The application does not create a verification token. DNS verification does
not require `GOOGLE_SITE_VERIFICATION`.

## 3. Check crawl and canonical signals

After deployment, check these live URLs:

- `https://<canonical-host>/robots.txt` should allow public pages and include
  `https://<canonical-host>/sitemap.xml`.
- `https://<canonical-host>/sitemap.xml` should list the homepage and the five
  public service pages using the configured canonical host.
- View the homepage and each service page source. Confirm each has a unique
  title and description, a self-referencing canonical, Open Graph/Twitter
  metadata, and an `index,follow` directive.
- Confirm each page's canonical hostname matches `SITE_URL`; test URLs with
  query parameters to ensure they do not become separate canonical pages.
- Confirm a nonexistent path returns the branded 404 and is not indexable.

If a page still has `noindex`, check that the production build has a valid
`SITE_URL`, is not a Vercel Preview deployment, and does not have
`ROBOTS_NOINDEX=true`.

## 4. Submit the sitemap

In Search Console, open **Sitemaps**, enter `sitemap.xml`, and submit it. Review
processing status and discovered URLs. Use **URL Inspection** to request
indexing for the homepage and important service pages after confirming their
canonical and robots directives.

## 5. Monitor and improve

- Review indexing, sitemap processing, enhancement reports, and query/page
  performance after Google has crawled the site.
- Use actual query and enquiry data to refine the keyword mapping in
  `KEYWORD-STRATEGY.md`; the current map contains no search-volume estimates.
- Add a location strategy only after the business confirms its public address
  or genuine service areas.
- Add a GA4 measurement ID only when supplied. The existing GTM container is
  present, but its deployed tags and consent configuration must be checked
  separately.
