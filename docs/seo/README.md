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

1. In Search Console, open Performance, choose the last 28 days, then Export > Download CSV.
2. Unzip it into `.local/seo/search-console/<today's date>/`. Two exports are enough for a comparison.
3. Run `npm run seo:weekly`.
4. Fix anything under "Problems" first. Then take one item from "Close to the first page".
5. Record changes and decisions in `SEO-CHANGELOG.md`.

"Worth a look" items never fail the check. The title and description lengths are display estimates, not Google limits.

## Page content rules

- Comparison tables on family pages come from `src/lib/family-comparison.ts` and repeat only figures published on the product pages. A missing figure reads "Confirmed in the quotation".
- After an English family page changes, review the French page and run `npm run french:check -- --reviewed`.
- Do not add `llms.txt`. No evidence was found that search services use it.
