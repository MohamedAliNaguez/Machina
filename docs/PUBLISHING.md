# Automatic translating and publishing

On 27 December 2026 the owner approved everything on the website for publication and for search in English and French, and asked for changes to be translated and published without a separate approval each time. On 30 December 2026 the owner approved the whole site in Spanish. This page describes how that works.

## What happens to a change

1. Someone publishes a change in Sanity, or a commit lands on `claude/technicsan`.
2. Claude runs `npm run site:publish`. The scheduled task **TECHNICSAN daily translate and publish** does this every day at about 18:00 while the Claude app is open. You can also ask Claude to publish at any time.
3. If the English text has no French or Spanish yet, the command stops and lists it. Claude writes the missing text, commits it and runs the command again.
4. The command builds the site, runs the tests, pushes to GitHub, deploys to Cloudflare and checks the live site. If nothing changed, it does nothing.

Build and test failures stop the release before deployment. A live check runs after Cloudflare has deployed, so a failure at that stage can leave the new build live. The publisher exits with a production alert, keeps the last verified release record and writes `.local/releases/live-problem.txt`. Claude’s daily task reports the alert and the rollback target to the owner. Further publishing pauses until the incident is resolved.

## Commands

| Command                                | Purpose                                                                                 |
| -------------------------------------- | --------------------------------------------------------------------------------------- |
| `npm run site:publish`                 | Publish if the content or code changed                                                  |
| `npm run site:publish -- --check`      | Build and list the pages that would change, without publishing                          |
| `npm run translations:check -- --list` | List text without French or Spanish as JSON, after a build                              |
| `npm run site:check`                   | Open every sitemap page of the build on phone and desktop; add `-- --live` for the site |

Run them from the `claude/technicsan` worktree with everything committed. If browser tests time out because the computer is busy, set `PUBLISH_TEST_GROUPS=2`: the same tests run, with fewer at once. Logs and the last release record are in `.local/releases/` in the primary checkout. `latest.json` names the current and previous Cloudflare deployments. If a check fails after deployment, the details are in `live-problem.txt`; see [Roll back](OPERATIONS.md#roll-back).

## Where the French text is

| Content                                        | File                                                                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Navigation, forms, About, Privacy, shared text | `src/data/french/site.json`                                                         |
| Product pages                                  | `src/data/french/products.json`                                                     |
| Text for new or changed content                | `src/data/french/catalogue.json`                                                    |
| Guides                                         | `src/data/french-guides/`, one file per guide                                       |
| Product addresses and search text              | `src/data/french-products.ts`                                                       |
| Guide addresses, search text and figures       | `src/data/french-guides.ts`                                                         |
| Family pages, product names and card text      | `src/data/french-catalogue.ts`                                                      |
| Figures                                        | `public/images/guides/fr/`, drawn by `scripts/draw-translated-guide-figures.mjs fr` |

The JSON files map each English text to its French text, so an English edit always asks for new French. French family pages are written separately. When an English family page changes, the build stops until its French text is reviewed and `npm run translations:check -- --reviewed` is run.

### Spanish

| Content                                        | File                                                                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Navigation, forms, About, Privacy, shared text | `src/data/spanish/site.json`                                                        |
| Family pages                                   | `src/data/spanish/families.json`                                                    |
| Product pages                                  | `src/data/spanish/products.json`                                                    |
| Text for new or changed content                | `src/data/spanish/catalogue.json`                                                   |
| Guides                                         | `src/data/spanish/`, one file per guide                                             |
| Addresses and search text of every page        | `src/data/spanish-pages.ts`                                                         |
| Figures                                        | `public/images/guides/es/`, drawn by `scripts/draw-translated-guide-figures.mjs es` |

Spanish pages show the English page with every text looked up in these files, so any English edit, family pages included, asks for new Spanish. Use neutral Spanish and the terms already there: _hormigón_ and _hormigonera_ (not _concreto_), _cisterna de cemento_, _GLP_, _cotización_, and _usted_.

Keep published addresses stable. Follow the terms already used in these files, for example _citerne à ciment_, _dépotage_, _malaxeur_ and _cuve_. Keep every number, unit, model and standard exactly as in English.

## Opening and closing pages

A page opens to search in all three languages once its content is complete and its French and Spanish exist. To close one, add its English address to `closedPages` in `src/data/owner-approval.ts` and publish. The old approval switches in Sanity no longer have any effect.

## What still needs the owner

- Facts that are not in Sanity or the repository: specifications, certificates, legal details, authors, prices and delivery terms. Never invent them.
- Real photographs. Illustrations stay marked as illustrations.
- Sending a real enquiry through the live form.
- Deleting content, spending money, and changing accounts or DNS.
