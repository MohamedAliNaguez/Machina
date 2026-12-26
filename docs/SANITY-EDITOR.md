# TECHNICSAN content editor

Open **https://technicsan-content.sanity.studio/** and sign in with the Google account used during setup. The project uses Sanity Free; you edit as Administrator. No paid subscription or separate Editor seat was purchased.

## What you can edit

- **Products:** 27 published products with descriptions, photographs, specifications, configuration tables, brochures and review status.
- **Guides & articles:** create a guide, add its text, a cover image, product-family reference, reading time, sources and actual author/reviewer details.
- **Six product families:** edit landing-page explanations, selection advice, buyer questions, production evidence, metadata and buyer requirements. The six families are fixed. The Studio menu still labels them “fixed five”.
- **Company & launch settings:** public contact details and approved company/privacy copy. Review switches remain off until approval.

The approved logo, slogan, visual design, history animation and product-3D registry remain in the website project. They are not arbitrary editorial fields.

## Write, review and publish

1. Open a product or create a guide. Changes save as a draft automatically.
2. Complete the languages selected for publication and keep stable URL fields. Turkish content is retained for the URL archive. The current catalogue and guides publish in English. French Home and Contact are reviewed through Company & launch settings, with separate SEO fields for each page.
3. Upload genuine product images, describe each in the languages you publish, and record rights/illustrative status honestly. Generic placeholder images remain labelled.
4. Use **Bilingual preview** to inspect the saved draft inside your signed-in Studio. This is a content preview, not a full website layout preview.
5. Resolve validation errors, then select **Publish** to make the approved content available to the website build.
6. Refresh the local website after a few seconds to see published changes. Unpublished drafts do not appear on it.

The latest three published guides appear on the homepage automatically. Each guide gets its own page and appears in Guides. A guide can be saved as a draft without publishing it. Three guides are published. Four guide drafts, for LPG, compressors, mixers and silos, are waiting for review. The Cement Bulkers and Compressors categories also have older unpublished drafts. Compare each one with the published version before publishing it, because it could overwrite newer text.

## Publishing content and deploying the website

Publishing in Sanity does **not** deploy the website. Each deployment is started by hand and needs the owner’s approval. The build reads published Sanity content and releases only approved pages to search. See [operations](OPERATIONS.md) for the steps.

To see the site locally, run `npm run dev` and open **http://127.0.0.1:4321/en/**; Sanity is the default content source. `CONTENT_SOURCE=repository` remains an offline recovery mode using the retained local catalogue.

## Public and private information

Sanity Free uses a public dataset. Treat published fields and uploaded assets as publicly readable, even while the website is offline. Draft documents require authentication, but uploaded assets must not contain confidential material. Keep customer enquiries, passwords, API tokens, private supplier provenance, internal pricing and restricted documents outside Sanity. The sales form continues using its existing separate delivery/storage path.

## Technical maintenance

- Public project configuration: `src/data/sanity.json` (`orvo6y9t`, `production`). Project IDs are not secrets.
- Connection and published-content validation: `npm run content:check`.
- Editor type check/build: `npm run studio:check` / `npm run studio:build`.
- Local editor: `npm run studio`, at http://127.0.0.1:3333/.
- Redeploy the editor after schema changes: `npm --prefix studio run deploy`. This publishes the authenticated editor, not the company website.
- Safe initial import: `npm run content:seed`. It skips existing published records and drafts, never replaces editorial work and retains review flags. Assets are deduplicated. Only active public catalogue content is imported; private archives are excluded.
- Backup including assets: from `studio/`, use the authenticated Sanity CLI `npx sanity datasets export production ../exports/technicsan-backup.tar.gz`. Use a unique dated filename for each backup and keep it private. Export before migrations; restore into a separate test dataset before considering production recovery.

Published content is fetched at build time. Production is static and requires a new manual deployment to reflect edits. Local development refreshes its content cache after two seconds. Missing or invalid CMS content fails the build; it does not silently substitute sample data.

## Search approval

Use the **Search readiness** tab on a product, category, article or company settings document. It reports company prerequisites and language-specific missing facts, metadata, evidence, genuine photography and author/reviewer dates. Publishing does not automatically approve a page for search. See [SEO release](SEO-RELEASE.md) before selecting the manual search-release deployment option.

## Website online / maintenance control

The separate [Website status tool](https://technicsan-content.sanity.studio/website-status) has **Switch to maintenance** and **Bring website online** buttons. This control acts on the deployed website within about 30 seconds and needs no build or deployment. Ordinary content publishing still follows the deployment process above. See [the status runbook](WEBSITE-STATUS.md) for operation, temporary-outage behavior and recovery.
