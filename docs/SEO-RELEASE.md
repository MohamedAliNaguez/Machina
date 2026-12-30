# TECHNICSAN search release

## Search scope and language rollout

English remains the default at `/en/`, with a permanent redirect from `/`. French is at `/fr/` and Spanish at `/es/`. The Turkish site is retired.

On 27 December 2026 the owner approved every page for search in English and French. On 30 December the owner approved the whole site in Spanish. The sitemap lists 135 pages: 45 in each language, covering Home, About, Contact, Privacy, the product list, the guides page, six families, 29 products and four guides. Every page has reciprocal language tags, with the English address as the default. Filtered product lists and the empty Brands page stay out of search.

A page opens once its content is complete and its French and Spanish exist. `src/data/owner-approval.ts` records the approval; add an English address to `closedPages` there to close that page in every language. The approval switches in Sanity are no longer used. See [Automatic translating and publishing](PUBLISHING.md) for the translation files and the release command.

The Cloudflare build maps known legacy Turkish URLs to current English equivalents by route purpose or stable content ID. Equivalent URLs respond with HTTP 301 and keep the query string. Known routes without a destination return 410, and unknown paths return 404. The build derives the inventory from current Sanity content, the repository catalogue and the existing legacy aliases. Preserve archived Turkish slugs and publication history for subsequent builds. The first live cutover should also compare the mapping against any additional URLs in Search Console.

`brand-only` in Sanity requires valid brand and contact facts. The full `company` scope also requires the company evidence below.

## Deployment

Production uses Cloudflare Pages with a managed certificate, HTTPS redirects and the canonical host `https://technicsan.com`. The deployed sales form uses Formspree. Cloudflare preview hostnames always receive `X-Robots-Tag: noindex, follow`, even when the production artifact is search-enabled. Design routes are removed from every production artifact.

`deployment/cloudflare/search-release.json` records that normal production deployments are search-enabled. `npm run cloudflare:build` and `npm run cloudflare:deploy` preserve the release by default. Readiness checks verify published content, the enquiry endpoint, HTTPS and canonical-host redirects before release. They do not send test emails.

Use `--review` explicitly to generate or deploy an entirely excluded review artifact. `--search-release` explicitly requests release; it cannot be combined with `--review`. The manual GitHub workflow defaults its `search_release` input to true; turning it off explicitly passes `--review`. Repository deployment credentials still need to be present for the GitHub button to work; local authenticated deployment remains available.

## Verification

Run `npm run check`, `npm test`, `npm run test:browser`, and `npm run studio:check`. Production build verification checks canonical URLs, reciprocal language alternates, structured data, internal links and sitemap membership. After deployment, confirm that the sitemap matches the expected pages, robots.txt permits production crawling, preview responses carry noindex, and representative Turkish URLs return the expected 301, 410 and 404. Test French validation and retry against a stubbed endpoint before release.

Run the full browser suite with its default development server. It runs in Chromium, and in WebKit (Safari's engine, iPhone size) for the key English and French pages, the menu, product photographs and the quotation form with delivery stubbed. A computer without WebKit fails the suite instead of skipping it. It covers design routes, French pages, local enquiry handling, and development-only test fixtures. On production, verify published routes, search directives, and the hosted enquiry flow with delivery stubbed.

Run `npm run seo:audit -- --live` to compare the production sitemap and page directives with the published content. The Cloudflare build also compares its sitemap with the expected paths, including when reusing an existing build with `--skip-build`. `npm run site:publish` runs all of these checks.

The sitemap gives each page a `lastmod` date from `src/data/page-dates.json`. A date applies only while the page keeps the title, description and main text it was recorded with; otherwise the build omits the date and names the page. After changing an approved page, run `npm run cloudflare:build`, then `npm run seo:dates` on the day of release, commit the updated file and build again. Do not refresh dates for pages that have not changed.

Submit `https://technicsan.com/sitemap.xml` to the owner-controlled Search Console property after deployment. Use live URL inspection on representative Home/Contact pages. An accepted sitemap or indexing request does not guarantee indexing or rankings. Historical reports can still list URLs crawled before the hosting move.

To tell Bing, Yandex and the other IndexNow search engines about changed pages, list them with `npm run seo:indexnow -- --since YYYY-MM-DD`, then add `--send`. Submit only pages that really changed, and never the same pages twice for one change. Google does not use IndexNow. The key file in `public/` is public by design.

## Expanding the release

Legal company name, public address, manufacturing evidence and actual technical author/reviewer remain outstanding. Complete and review these facts before switching to company scope. Do not invent verification flags, addresses, dates or authors.

## Growth roadmap and weekly review

- Use the [SEO roadmap](SEO-ROADMAP.md) to prioritise listings, guides and export languages by buyer demand, evidence and enquiry fit.
- Add real photographs and confirmed specifications to pages that still rely on illustrations or have no specification list.
- Ukrainian (`uk`) and Russian (`ru`) need the owner's approval before work starts. Check Cyrillic fonts and the complete enquiry flow for Ukrainian and Russian. Use search and enquiry demand to select further European languages.
- The weekly review runs Mondays at about 09:00 Tunis time as a scheduled task in the Claude app. Check live crawl directives, release scope, indexing, clicks, impressions, queries and landing pages. Include aggregate organic enquiries once approved measurement is available. Report meaningful changes and flag inaccessible data as unverified.
