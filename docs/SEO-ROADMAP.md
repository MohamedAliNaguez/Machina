# TECHNICSAN SEO roadmap

**Goal** — Grow qualified equipment enquiries from organic search. Use indexing and impressions to diagnose visibility, and use enquiry and sales data to decide where to invest.

## Status · 26 December 2026

- The live sitemap contains twenty-four canonical pages: English Home, Contact, the six category pages, the cement bulker unloading guide, five LPG products (semi-trailer, bobtail, domestic tank, bulk tank and vaporiser) and the V-type cement bulker, plus French Home, Contact, the French unloading guide and the six French family pages (live since 27 December 2026). The live audit passed.
- The release records show the eight earlier pages indexed by 18 December and the unloading guide indexed after its 23 December release. Confirm them again in Search Console at the next weekly review.
- All 29 product pages remain `noindex` under the latest owner instruction. French product pages, the other two guides, About and Privacy are not translated yet.
- Fuel Tankers & Storage Tanks was approved on 16 December. Cement silo sizing is published and still needs its author, technical review and search approval.

## Starting point · 14 December 2026

This section is the original baseline, kept for comparison.

- The [live sitemap](https://technicsan.com/sitemap.xml) contains seven canonical English pages. Home, Contact and the five equipment categories are approved under the brand release. A live check confirmed that all seven load and allow indexing. The five priority product URLs below also load and currently serve `noindex,follow`.
- Search Console accepted the seven-URL sitemap. URL Inspection confirmed Cement Bulkers, LPG, Compressors and Cement Silos in the index. Mixers passed Google's live test. Its last indexed report still showed the 1 December crawl, when the page carried `noindex`. Check this URL on the next run.
- The published Sanity audit matched the live scope. Company scope still requires verified business identity and address, documented manufacturing role, privacy review and owner approval. Product and guide evidence is tracked separately for each page. The homepage check found no consent-based measurement interface in production. Verify the measurement setup before reporting organic quote totals.

## First 90 days

| Timing     | Work                                                                                                                                                                                                                                                                                                   | Ready when                                                                                                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Days 1–14  | Compare the live sitemap with published Sanity approvals. Capture a dated Search Console baseline by page, query and country, and check Mixers. Map buyer queries to a single category, product or guide. Prepare the first product evidence and copy packets below.                                   | The baseline records the date range and source for each metric. Each priority page has a proposed title, description, buyer decision, source list and a short list of facts for review.                                                  |
| Days 15–30 | Improve the English priority listings and links from their categories and guides. Test mobile specs, image captions and product selection in the quote form. Check aggregate enquiry tracking with test delivery stubbed and privacy settings applied.                                                 | The first batch is reviewable, quote context survives on mobile and any live measurement has owner approval. Page-level review records the final values, configuration and photo permissions.                                            |
| Days 31–60 | Prepare two existing buyer guides for review. Start with cement bulker selection and silo sizing. Use their internal links to answer the buyer's next question. Triage the next product batch from search demand, useful enquiries and completeness of evidence.                                       | Each guide has a genuine author, technical reviewer, source list and actual review/publication dates when applicable. The first decision on company or product indexing is backed by documented evidence and an explicit owner decision. |
| Days 61–90 | Prepare French Home and Contact, their search copy and the full French enquiry flow for owner review. Verify reciprocal language alternates in a release candidate. Reorder the product backlog using traffic, enquiries and sales feedback. Keep Spanish, Ukrainian and Russian queued behind French. | French is ready for a decision on both pages together. A 28-day comparison shows which category and product pages attracted relevant searches, clicks and qualified enquiries where recorded.                                            |

The dates are working milestones. A draft can advance while company or page-level approval is pending. Publication and indexing follow the [SEO release runbook](SEO-RELEASE.md).

## First product batch

Work in the order below unless Search Console or sales data supports a change. This starting order follows buyer decision needs and the work already done in the catalogue. The [search-intent audit](SEO-AUDIT.md) and private technical research notes provide a research starting point. Supplier and competitor material establishes industry terminology and comparison points. TECHNICSAN product claims require evidence for the offered configuration.

| Product                                                                             | Buyer decision the page should answer                                                    | Evidence to request                                                                                                                |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [LPG dispenser skid](https://technicsan.com/en/products/lpg-dispenser-skid-system/) | Does the requirement call for metered dispensing or filling cylinders by weight?         | Offered duty, metering basis, included equipment, throughput conditions, destination documentation and image rights.               |
| [LPG scale skid](https://technicsan.com/en/products/lpg-scale-skid-system/)         | Which cylinder sizes and target weights can the offered configuration handle?            | Cylinder formats, scale type, filling positions, documented throughput assumptions, offered configuration and image rights.        |
| [V-type cement bulker](https://technicsan.com/en/products/v-type-silobas/)          | Does the offered hopper layout suit the material, receiving silo and unloading method?   | Current model sheet, tank volume, payload basis, unloading connections, compressor interface and image rights.                     |
| [W-type cement bulker](https://technicsan.com/en/products/w-type-silobas/)          | Which hopper and outlet layout fits the job?                                             | Model-specific specification table, supported configurations, axle and payload documentation, outlet arrangement and image rights. |
| [BNB 72-E compressor](https://technicsan.com/en/products/bnb-72-e/)                 | Does the electric unit meet the receiving system's duty and available electrical supply? | Airflow and working pressure with rated conditions, electrical configuration, installation drawing and image rights.               |

The product owner or sales team confirms what is offered and how buyers qualify it. The marketing owner approves page copy and publication. Where authorised company records or image permissions are available, reference them privately and keep confidential documentation out of website output.

## Weekly SEO automation

The automation runs in the Claude app on Mondays at about 09:00 Tunis time, continuing until the owner asks to stop. It takes the highest-priority useful task each run and carries forward outstanding dependencies.

1. Run `npm run seo:audit` against published Sanity and check the live sitemap, robots directives, canonicals, internal links and representative retired Turkish responses. Check URL Inspection and Search Performance when the authorised session is available. Record the evidence and dates.
2. Research current buyer terminology and competing pages. Compare published source documents against the product evidence already on file. Prepare the next page or guide in a local draft and implement reversible fixes locally when verified. Keep unrelated worktree changes intact.
3. Name the page, facts and approval needed for each blocked item. Validate work with the relevant existing checks. Prepare a focused diff or review draft and open a `noindex` local preview as needed. Apply production changes under the runbook and the owner's explicit approval for that release.
4. In the run’s report, list meaningful changes, completed drafts or fixes, and concrete owner decisions. If authenticated Search Console, analytics or local workspace access fails, label those checks unavailable and continue public and local work that is accessible. Store only aggregate enquiry counts and evidence references.

### Measures

| Measure                | How to review                                                                                                                                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Technical availability | Compare approved sitemap membership with production HTTP, canonical and robots checks. Record unexpected drift.                                                                                                       |
| Indexing               | Track how many of the approved URLs URL Inspection confirms indexed. Use a live test when the crawled result appears stale or reports a block.                                                                        |
| Buyer visibility       | Compare the latest complete 28 days against the prior 28 days using Web search clicks, impressions and CTR by page, relevant query and country. Separate branded and product-intent queries where data is sufficient. |
| Sales impact           | Count successful organic quote submissions and sales-qualified enquiries by equipment family when measurement and sales attribution are available. Treat an unavailable metric as unmeasured.                         |

Official references for [Search Console reporting](https://developers.google.com/search/docs/monitor-debug/search-console-start/) and [localized URL alternates](https://developers.google.com/search/docs/specialty/international/localized-versions).
