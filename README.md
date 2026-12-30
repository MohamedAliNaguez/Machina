# TECHNICSAN

An English Astro product catalogue for TECHNICSAN with six equipment families: **Cement bulkers, LPG, Compressors, Mixers, Silos, and Fuel Tankers & Storage Tanks**. Sanity holds 27 published products, and the site builds 29 product pages because the electric and diesel BNB 102 pages come from the repository. The site also has galleries, family and search filters, three published guides and a sales enquiry form. The whole site is in English and French, and the Turkish site is retired. Products and guides are edited in the company's free Sanity project. Shared branding is documented in `DESIGN.md`; scalable logo assets live in `public/brand/`.

## Cloudflare Pages hosting

The live website is hosted on [Cloudflare Pages](https://technicsan.com/en/). The domain stays registered at Namecheap; Cloudflare manages DNS and valid HTTPS for the apex and www. Company email runs on Zoho Mail, and enquiries go through Formspree. The whole site is published in English, French and Spanish and open to search. See [Automatic translating and publishing](docs/PUBLISHING.md).

Use `npm run cloudflare:build` to validate and build published Sanity content, and `npm run cloudflare:deploy` to publish using the owner account. The manual-only GitHub workflow runs the same deployment. See [migration status](docs/CLOUDFLARE-MIGRATION.md) for the hosting history. Pushes and Sanity edits do not automatically publish.

## Run locally

Requires Node.js 24 LTS and npm. From this directory:

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:4321/en/** (the default) or the French and Spanish sites at **http://127.0.0.1:4321/fr/** and **http://127.0.0.1:4321/es/**. The development API automatically creates `.local/enquiries.sqlite` using Node's built-in SQLite. It stores example submissions locally and never sends real emails. Use invented contact details while testing.

```sh
npm run check
npm test
npm run build
npm run test:browser
```

Browser tests require Playwright's free Chromium and WebKit (`npx playwright install chromium webkit`). WebKit is Safari's engine and runs `tests/browser/safari.spec.ts` on an iPhone screen; use `npm run test:browser -- --project=safari` for those tests alone. The installer deletes browser versions it considers unused, so set `PLAYWRIGHT_SKIP_BROWSER_GC=1` first if other tools on the computer need them. `npm run preview` serves built HTML only. Use `npm run dev` for working local form submissions, or `npm run local:cloudflare` for the Cloudflare runtime after applying the local D1 migration.

## Content editor

Open **[TECHNICSAN Content Studio](https://technicsan-content.sanity.studio/)** and sign in with the owner account used during setup. Sanity Free is connected and holds the families, products, guides and company settings. Three guides are published. Four more guide drafts are waiting for review in Studio. See [the editing guide](docs/SANITY-EDITOR.md).

Run `npm --prefix studio ci`, then `npm run studio` for a local editor. `npm run content:check` checks the published content connection. Public project defaults live in `src/data/sanity.json`; never put secrets in `SANITY_STUDIO_*` or `PUBLIC_*` variables. `CONTENT_SOURCE=repository` uses the retained local catalogue for offline recovery. Failed CMS requests stop the build instead of silently substituting sample content.

For full-site draft preview builds, see [operations](docs/OPERATIONS.md). Draft tokens are server/build secrets. Preview access must be restricted at the hosting layer before uploading company drafts.

## Architecture

- Astro static rendering; small TypeScript interactions, no React bundle on public pages.
- Self-hosted Barlow Condensed headings and Source Sans 3 body text, including Turkish characters; Anton remains only for legacy design studies.
- Sanity authenticated editor; published content fetched at build time.
- Cloudflare Pages serves the public site; Formspree handles hosted enquiries.
- Optional native Functions/D1 enquiry storage remains separate from the deployed site.
- The optional native backend supports Resend and retries; production continues using the confirmed Formspree inbox.
- Retired Turkish URLs redirect to their English equivalents through stable content IDs. Search/filter state lives in URL parameters.

See [design rules](DESIGN.md), [content/launch requirements](docs/CONTENT.md), [operations and recovery](docs/OPERATIONS.md), and [asset sources](docs/ASSETS.md).

## Preview and launch

`npm run build` creates a review build that is entirely **noindex**, has an empty sitemap and uses sample labels. `npm run cloudflare:build` creates the production build, which opens complete pages to search. `npm run site:publish` builds, tests and releases it. No sales contact destinations are invented.

Production requires genuine company copy, approved machine images/specifications, reviewed translations and privacy copy, actual contact details, and provider configuration. `PUBLIC_LAUNCH_READY=true` requires valid production HTTPS and approved company details. Individual pages also need complete content and French and Spanish text. See the launch preflight in the operations guide. All accounts should belong to the company. The old GitHub Pages address redirects to technicsan.com. No paid provider plan has been enabled.

The approved steel interior screen family is implemented across the public templates. See [visual and functional review](design-qa.md) for comparison evidence, tested journeys and remaining launch inputs.

## SEO release workflow

See [SEO release and measurement](docs/SEO-RELEASE.md) for the export-language rollout, Search readiness checklist and deployment checks. `npm run seo:audit` reports pages with missing content. The manual Cloudflare deployment workflow defaults to opening complete pages to search and runs production preflight. Turn off `search_release` to create a fully excluded review deployment.
