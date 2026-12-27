# TECHNICSAN search release

## Search scope and language rollout

English remains the default at `/en/`, with a permanent redirect from `/`. The November 2026 brand release originally covered English and Turkish Home and Contact. The Turkish site is now retired. Since 27 December 2026 the live sitemap has listed twenty-four pages: English Home, Contact, the six category pages, the cement bulker unloading guide, five LPG products and the V-type cement bulker, plus French Home, Contact, the French unloading guide and the six French family pages. The sitemap reflects the published Sanity settings at build time.

French Home and Contact went live at `/fr/` and `/fr/contact/` on 27 December 2026. Both leave the production build if a French approval below is removed. To restore them, in Sanity open **Company & launch settings**, review both pages and the enquiry flow, then enable **French Home, Contact and enquiry flow reviewed**. Add the French search title and description for both pages and approve each. Publish the settings and rebuild. Both French pages enter the production build together after those checks pass. Search-ready English and French equivalents have reciprocal language tags and use the approved English URL as the default.

The French products list (`/fr/produits/`) and the six French family pages (`/fr/categories/…/`) went live on 27 December 2026 with the owner’s approval. To take them out of a release, set `frenchCatalogueApproved` to `false` in `src/data/french-catalogue.ts` and rebuild. After changing their text, build, run `npm run seo:dates`, and build again. Each family page is indexed only while its English page is. The products list stays `noindex`, as in English. French product cards open the English product pages until those are translated. When English family text or product facts change, update `french-catalogue.ts` as well.

The French version of the cement bulker unloading guide went live on 27 December 2026 with the owner’s approval. To take it out of a release, remove its `publishedAt` date in `src/data/french-guides.ts` and rebuild. A new French guide stays in local previews until that date is set. After changing its text, build, run `npm run seo:dates`, and build again. Its text is in `src/data/french-guides/`, keyed by the English text in Sanity. If the English guide changes, the build stops and lists the text that needs a French version.

The Cloudflare build maps known legacy Turkish URLs to current English equivalents by route purpose or stable content ID. Equivalent URLs respond with HTTP 301 and keep the query string. Known routes without a destination return 410, and unknown paths return 404. The build derives the inventory from current Sanity content, the repository catalogue and the existing legacy aliases. Preserve archived Turkish slugs and publication history for subsequent builds. The first live cutover should also compare the mapping against any additional URLs in Search Console.

`brand-only` requires valid brand and contact facts plus separate language-specific approvals. It covers Home, Contact, explicitly approved reference categories, the two supplier-product candidates (tracked in private notes) once approved individually, and the English [cement bulker unloading guide](UNLOADING-GUIDE.md) once its article checks pass. The full `company` scope requires the company evidence below in addition to each page’s checks. Catalogue filters are always excluded, and public excluded pages remain crawlable so crawlers can read the indexing directives.

## Deployment

Production uses Cloudflare Pages with a managed certificate, HTTPS redirects and the canonical host `https://technicsan.com`. The deployed sales form uses Formspree. Cloudflare preview hostnames always receive `X-Robots-Tag: noindex, follow`, even when the production artifact is search-enabled. Design routes are removed from every production artifact.

`deployment/cloudflare/search-release.json` records that normal production deployments are search-enabled. `npm run cloudflare:build` and `npm run cloudflare:deploy` preserve the release by default. Readiness checks verify published content, the enquiry endpoint, HTTPS and canonical-host redirects before release. They do not send test emails.

Use `--review` explicitly to generate or deploy an entirely excluded review artifact. `--search-release` explicitly requests release; it cannot be combined with `--review`. The manual GitHub workflow defaults its `search_release` input to true; turning it off explicitly passes `--review`. Repository deployment credentials still need to be present for the GitHub button to work; local authenticated deployment remains available.

## Verification

Run `npm run check`, `npm test`, `npm run test:browser`, and `npm run studio:check`. Production build verification checks canonical URLs, reciprocal language alternates, structured data, internal links and sitemap membership. After deployment, confirm that the sitemap matches published approvals, robots.txt permits production crawling, preview responses carry noindex, and representative Turkish URLs return the expected 301, 410 and 404. Test French validation and retry against a stubbed endpoint before release.

Run the full browser suite with its default development server. It covers design routes, draft French pages, local enquiry handling, and development-only test fixtures. On production, verify published routes, search directives, and the hosted enquiry flow with delivery stubbed.

Run `npm run seo:audit -- --live` to compare the production sitemap and page directives with published Sanity approvals. The audit covers all 29 products, including the two BNB 102 pages and the LPG photos that come from the repository. The LPG semi-trailer, bobtail, domestic tank, bulk tank and vaporiser, and the V-type cement bulker, opened to English search on 27 December 2026 with the owner’s approval. To close one, turn off its search approval in Sanity and release again. The Cloudflare build also compares its sitemap with the approved paths returned by the release preflight, including when reusing an existing build with `--skip-build`.

The sitemap gives each page a `lastmod` date from `src/data/page-dates.json`. A date applies only while the page keeps the title, description and main text it was recorded with; otherwise the build omits the date and names the page. After changing an approved page, run `npm run cloudflare:build`, then `npm run seo:dates` on the day of release, commit the updated file and build again. Do not refresh dates for pages that have not changed.

Submit `https://technicsan.com/sitemap.xml` to the owner-controlled Search Console property after deployment. Use live URL inspection on representative Home/Contact pages. An accepted sitemap or indexing request does not guarantee indexing or rankings. Historical reports can still list URLs crawled before the hosting move.

## Expanding the release

Legal company name, public address, manufacturing evidence and actual technical author/reviewer remain outstanding. Complete and review these facts before switching to company scope. Categories require original evidence and translated editorial content; products require verified technical facts and genuine approved photography; guides require genuine authorship, sources and review/publication dates. Publishing in Sanity remains separate from search approval and requires a website rebuild. Do not invent verification flags, addresses, dates or authors to pass a gate.

## Growth roadmap and weekly review

The 13 December 2026 readiness check confirmed that all four proposed category pages served HTTP 200 with self-referencing canonicals. Each had the published English category explanation, selection advice and buyer questions required by the brand release.

### English category approvals

Get the owner's approval for each named English category page and its search copy. The reference-category option covers the factual catalogue listings and comparison guidance. Production evidence is required for company scope.

The owner approved Cement Bulkers and LPG on 13 December 2026, then Compressors and Mixers on 14 December 2026, for the English brand release.

On 16 December 2026, the owner approved the English [Fuel Tankers & Storage Tanks category](https://technicsan.com/en/categories/fuel-tankers-and-storage/) for the brand release. The published page compares tanker trailers, single-wall tanks, and double-wall tanks. The three product listings have separate approvals.

For each approved page, record the English title and description below in **Search title (without TECHNICSAN suffix)** and **Search description** in Sanity. The approved CMS fields take precedence over the website's fallback copy.

| Page                                                                                           | English search title                                   | English search description                                                                                                                                             |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Cement Bulkers](https://technicsan.com/en/categories/cement-bulker/)                          | Bulk Cement Tanker Trailers and Cement Bulkers         | Compare V-type and W-type cement bulker trailers for pneumatic unloading. Review tank volume, hopper layouts and receiving-silo connections before requesting a quote. |
| [LPG](https://technicsan.com/en/categories/lpg-catalog/)                                       | LPG Tanks, Tanker Trailers, Bobtails and Filling Skids | Compare LPG storage tanks, tanker trailers, bobtails, dispenser skids, cylinder-filling scales and vaporisers by application.                                          |
| [Compressors](https://technicsan.com/en/categories/compressors/)                               | Cement Bulker Air Compressors, Electric and Diesel     | Compare electric and diesel BNB 72 and BNB 102 air compressors for cement bulker unloading. Review listed airflow, working pressure, weight and mounting dimensions.   |
| [Mixers](https://technicsan.com/en/categories/mixers/)                                         | Concrete Truck Mixers and Transit Mixers               | Compare wet-system, lightweight, standard, semi-trailer, tunnel and custom concrete mixers. Review drum capacity, chassis compatibility and discharge layouts.         |
| [Fuel Tankers & Storage Tanks](https://technicsan.com/en/categories/fuel-tankers-and-storage/) | Fuel Tanker Trailers & Fuel Storage Tanks              | Compare fuel tanker trailers and single-wall and double-wall fuel storage tanks for bulk fuel transport and on-site storage.                                           |

Set **Search approval by language → EN** to `approved` and turn on **Allow search with the brand release** for each approved category. Check **Search readiness**, then publish the approved records and run the release verification above. The current English approvals cover nine sitemap URLs: Home, Contact, the six categories and the cement bulker unloading guide. Verify the released pages allow indexing on the production host before requesting indexing for their canonical URLs in Search Console. The reference-category approvals apply to the category URLs. Individual product and guide pages have their own release gates.

- Use the [SEO roadmap](SEO-ROADMAP.md) to prioritise listings, guides and export languages by buyer demand, evidence and enquiry fit.
- Review the original references, genuine photo permissions and technical facts for eligible products. Review guide authorship, citations and dates before approving related buyer guides. Translate approved pages for French when content and enquiry handling are ready.
- Roll out Spanish (`es`), Ukrainian (`uk`), and Russian (`ru`) after the English/French launch as reviewed content becomes ready. Check Cyrillic fonts and the complete enquiry flow for Ukrainian and Russian. Use search and enquiry demand to select further European languages.
- The weekly review runs Mondays at about 09:00 Tunis time as a scheduled task in the Claude app. Check live crawl directives, release scope, indexing, clicks, impressions, queries and landing pages. Include aggregate organic enquiries once approved measurement is available. Report meaningful changes and flag inaccessible data as unverified.
