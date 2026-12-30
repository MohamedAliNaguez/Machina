# SEO knowledge base and monitoring

This repository is public, so the search data and commercial plans are kept outside Git, in `.local/seo/` of the primary checkout:

| File                                                         | Contents                                            |
| ------------------------------------------------------------ | --------------------------------------------------- |
| `SEO-AUDIT.md`                                               | Baseline of 28 December 2026 and open problems      |
| `SEO-STRATEGY.md`                                            | Priorities, targets, tool decisions                 |
| `KEYWORD-MAPPING.md`, `COMPETITOR-ANALYSIS.md`               | Search intent by page, competitor gaps              |
| `CONTENT-ROADMAP.md`, `BACKLINK-STRATEGY.md`, `GEO-AUDIT.md` | Content, links from other websites, AI search       |
| `SEO-CHANGELOG.md`                                           | What changed, what was decided, what the owner owes |
| `search-console/<YYYY-MM-DD>/`, `reports/`                   | Search Console exports and weekly reports           |

The [release runbook](../SEO-RELEASE.md) and [roadmap](../SEO-ROADMAP.md) still apply.

## Commands

All are free, read-only on the website and need no account.

| Command                                       | What it does                                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run seo:check`                           | Checks the live site: broken links, metadata, canonicals, sitemap, language links and structured data. Lists changes since the last run. Fails on any problem |
| `npm run seo:check -- --build`                | The same checks on the finished build in `dist`, before a release                                                                                             |
| `npm run seo:check -- --external`             | Also tests links to other websites                                                                                                                            |
| `npm run seo:queries -- <folder> [<earlier>]` | Reads a Search Console export: searches by equipment, searches close to the first page, searches without a page                                               |
| `npm run seo:weekly`                          | Runs the live check and the newest export together and saves a dated report                                                                                   |
| `npm run seo:audit -- --live`                 | Compares the live site with the published Sanity content                                                                                                      |
| `npm run perf:baseline`                       | Lighthouse speed measurements                                                                                                                                 |

## Weekly routine

1. Run `export-search-console.py` in `.local/seo/` with the Search Console environment (the weekly task holds the exact command). It saves the latest 28 days and `Inspection.json`, which is Google's view of every sitemap page. Without the connection, choose the last 28 days in Search Console, use Export > Download CSV and unzip it into `.local/seo/search-console/<today's date>/`; the page inspection is then missing and the report says so.
2. Run `npm run seo:weekly`.
3. Fix anything under "Problems" and "Problems to fix" first. Then take one item from "Close to the first page".
4. Record changes and decisions in `SEO-CHANGELOG.md`.

"Worth a look" items never fail the check. The title and description lengths are display estimates, not Google limits.

## Structured data monitoring

The weekly report counts, for each type Google detected, the pages with errors and the pages not yet on Google. It compares them with the previous inspection. The command fails when Google reports a structured data error other than the expected one below, or when a page drops off Google.

**Expected:** product pages have no price, review or rating, because TECHNICSAN sells by quotation. Google reports `Either "offers", "review", or "aggregateRating" should be specified`. The pages can still be on Google; they cannot show product results.

**Never clear that error with an invented value.** Add a price, review or rating only when it is real, supplied by the owner and visible on the page. `npm run seo:check` fails if product data holds a price of zero, a price without a currency, or a price, reviewer or rating that visitors cannot see.

## Page content rules

- Comparison tables on family pages come from `src/lib/family-comparison.ts` and repeat only figures published on the product pages. A missing figure reads "Confirmed in the quotation".
- After an English family page changes, review the French page and run `npm run translations:check -- --reviewed`.
- Do not add `llms.txt`. No evidence was found that search services use it.
