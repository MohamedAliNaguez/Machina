# TECHNICSAN search audit

This is a dated record of the 13 December 2026 audit. For the current search scope, see the [release runbook](SEO-RELEASE.md) and the [roadmap status](SEO-ROADMAP.md).

The 13 December 2026 audit fetched 41 public English pages and checked their titles, descriptions, canonical links, main headings, indexing directives and social images. The three sitemap entries were English Home, Contact and Cement Silos. Product, catalogue and guide pages returned HTTP 200 with `noindex,follow`. HTTP, `www`, trailing-slash and `index.html` variants redirected to canonical HTTPS pages. Sampled legacy product and Turkish redirects preserved query strings. Unknown paths returned HTTP 404.

## Search intent by landing page

| Landing page             | Primary language and buyer intent                                                             | Supporting pages                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Home                     | TECHNICSAN industrial equipment catalogue, bulk transport, storage, mixing and compressed air | Six equipment families and contact                                                                   |
| Cement bulkers           | Cement bulker trailer, bulk cement tanker, pneumatic unloading                                | V-type and W-type product pages, buying checklist and unloading guide                                |
| LPG equipment            | LPG storage tank, LPG tanker trailer, bobtail, filling skid                                   | Separate product pages for transfer, metered dispensing, filling by weight, storage and vaporisation |
| Compressors              | Cement bulker air compressor, electric compressor, diesel compressor                          | BNB 72 and BNB 102 variants, unloading and compressor selection guide                                |
| Concrete mixers          | Concrete truck mixer, transit mixer                                                           | Wet-system, lightweight, standard, semi-trailer, tunnel and custom configurations                    |
| Cement silos             | Cement storage silo, cement silo capacity, usable storage                                     | Seven capacity groups and the silo sizing guide                                                      |
| Fuel tankers and storage | Fuel tanker trailer, fuel storage tank, single-wall and double-wall tanks                     | Fuel tanker trailer, single-wall tank and double-wall tank pages (added after the audit)             |
| Contact                  | TECHNICSAN sales contact, industrial equipment quote                                          | Equipment links and product-aware enquiries                                                          |
| Guides                   | Cement bulker buying guide, unloading compressor selection, cement silo sizing                | Related family and equipment pages                                                                   |

Search terms are drawn from product configurations and industry terminology. Search Console impressions, rankings and keyword volumes were unavailable. [Equipment terminology and pneumatic transport](https://www.feldbinder.com/en/road.html) · [Concrete mixer terminology](https://www.liebherr.com/en-tw/p/70959-6190975) · [Google guidance on headings and crawlable links](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)

## Implemented checks and improvements

- The catalogue assigned distinct English metadata to the five families and 26 products in place at the time. CMS-approved titles and descriptions retain precedence. The homepage has a descriptive main heading, while the Pressure artwork and slogan remain in the hero. Guide titles address their decision task, and product specification sections point to relevant published buying and sizing guides.
- Social cards use the page or product image where available and include image descriptions. Indexable category pages can describe their visible product list in structured data. Product and article markup still follows the indexability and evidence rules. Pricing, reviews and ratings require verified facts appropriate to the page. [Google title guidance](https://developers.google.com/search/docs/appearance/title-link) · [Google snippet guidance](https://developers.google.com/search/docs/appearance/snippet) · [Google product markup requirements](https://developers.google.com/search/docs/appearance/structured-data/product-snippet)
- Built output checks enforce one main heading, a unique title and description per language, a single exact canonical, and matching social URL and card metadata. Existing checks cover sitemap membership, crawl directives, locale reciprocity, redirects, structured data parsing and internal paths.
- Live Lighthouse diagnostics across the homepage, LPG category and V-type bulker scored 96–99 for performance across six mobile and desktop runs. Lab LCP ranged from 0.72 to 2.39 seconds and CLS from 0 to 0.037. These measurements do not establish field Core Web Vitals. [LCP measurement and optimisation](https://web.dev/articles/optimize-lcp/)

## Publication and measurement

The [release runbook](SEO-RELEASE.md) controls indexing. At the time of the audit, Home, Contact and Cement Silos were approved. The other five categories and the cement bulker unloading guide were approved later in December 2026. Model-specific specifications and image rights, author and reviewer details for the other guides, and reviewed French copy are still outstanding. Record approvals in Sanity, then verify the generated sitemap and alternates. Once the owner-controlled Search Console property is accessible, check sitemap processing, representative URL Inspection results, regional queries and landing-page impressions alongside field performance data. [Google canonical signals](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
