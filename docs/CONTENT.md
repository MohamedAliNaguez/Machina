# Content and launch requirements

## Approved product scope

TECHNICSAN has six product types, in this order:

| Stable ID                | English                      | Turkish (archive)                | English category page                    |
| ------------------------ | ---------------------------- | -------------------------------- | ---------------------------------------- |
| cement-bulker            | Cement bulker                | Çimento silobası                 | /en/categories/cement-bulker/            |
| lpg-catalog              | LPG catalog                  | LPG kataloğu                     | /en/categories/lpg-catalog/              |
| compressors              | Compressors                  | Kompresörler                     | /en/categories/compressors/              |
| mixers                   | Mixers                       | Mikserler                        | /en/categories/mixers/                   |
| silos                    | Silos                        | Silolar                          | /en/categories/silos/                    |
| fuel-tankers-and-storage | Fuel Tankers & Storage Tanks | Akaryakıt tankerleri ve depolama | /en/categories/fuel-tankers-and-storage/ |

`src/data/product-types.ts` owns these types and their buyer-requirement prompts. Content validation rejects a missing or extra type. Sanity's category picker uses the same approved IDs. Sanity holds the 27 published products. The site builds 29 product pages, because the electric and diesel BNB 102 pages come from the repository. `src/data/catalogue-products.json` is the recovery copy. The original 155-entry inventory and unused reference images are preserved in the ignored private archive `.local/catalogue-archive/2026-11-21/`. See [EDITORIAL-WORKFLOW.md](EDITORIAL-WORKFLOW.md) for editing, approval and recovery. Original source publishers, URLs, retrieval dates and image credits are retained privately under `.local/catalogue-provenance/`. The public catalogue uses neutral product URLs and image filenames. These are manufacturer-reference entries, not confirmed TECHNICSAN stock listings. See REFERENCE-IMPORT.md for import coverage and exceptions. The English label **LPG catalog** is retained exactly as requested by the owner.

## Approve imported products and replace source photographs

For each actual product, supply its approved bilingual name, genuine model reference, one of the six category references, current model photographs, bilingual image descriptions, private source reference, applications, verified specifications and a brochure if approved for public use. Document image rights and whether a photograph shows the exact product or an illustrative configuration.

Replace `images` with the approved files or Sanity image assets. Set `placeholder: false`; set `illustrative: false` only for genuine approved product photography. Product galleries render from the image array. Search engines receive the real photographs, or the other pictures when a product has no picture marked as a photograph. A generated picture is saved as `…-illustration.webp` and keeps the caption “Illustration”. Do not substitute old excavator/loader images or generated product renderings for real photos.

Only publish technical details supported by the actual model documentation. Relevant fields can include pressure, capacity, dimensions, material, drive and interfaces, depending on the product. Do not assume every mixer or silo is pressurised. The requirement prompts are enquiry questions, not specifications or engineering instructions. Leave specifications empty in labelled previews rather than inventing numbers. Verified product records must include real specifications.

Product and category pages use `/en/products/` and `/en/categories/`. The Turkish site is retired. Its known URLs redirect to English pages or return 410. General catalogue filters use product type and text search. The former construction categories and new/used split are retired. Do not redirect former excavator pages to unrelated pressure products.

## Ownership and editorial review

The TECHNICSAN name/logo, Ankara location and the original five product types were supplied by the owner. The fuel tanker and storage family was added later and approved for search on 16 December 2026. The owner also supplied **+90 532 712 24 17** for phone/WhatsApp and **info@technicsan.com** for email on 18 November 2026. The public email is now **hi@technicsan.com**. The current public contact references live in `src/data/contact.json`. Shared contact links appear on every page and on the contact screen; product-page email and WhatsApp links include the translated product name and its page URL. When using Sanity content, enter the same references in Company & launch settings. The owner separately authorised direct email enquiries and verified the company Formspree account. Hosted delivery is configured in `src/data/enquiry-delivery.json`; local development remains an email-free SQLite preview.

Legal company details, exact address, represented brands, certifications, history, customer names and business claims remain unverified. Do not infer these from reference sites.

Three guides are published: the cement bulker quotation checklist, cement bulker unloading and cement silo capacity. All three are open to search in English and French. Four private drafts remain in Sanity for LPG enquiries, compressor selection, mixer and chassis matching, and silo enquiries. Complete actual authorship, sources, image descriptions and technical review before publishing. Search approval also requires real publication and review dates. Do not invent operating parameters, certificates, reviews, prices or endorsements.

## Search and publishing

Keep each published language complete, with reciprocal alternates, truthful descriptions, internal links and canonical URLs. Category pages own product-family intent; actual model pages own model intent. Filter combinations remain `noindex`. Unverified reference pages do not emit Product schema or prices; genuine verified products may emit truthful Product metadata.

The pressure-centred brand hero uses abstract artwork, not a product photograph or a technical instrument reading. Public launch requires verified identity/contact/privacy copy, actual product content and photographs, working enquiry storage/notifications, challenge keys and the approved production domain. `noindex` is not access control. Authentication is required for private editorial drafts.

The existing enquiry storage/API field `machineId` remains a compatibility detail. Visitor links use the `product` query parameter; legacy `machine` parameters are accepted. Never send personal form values to analytics.

# Temporary original-source review

During local development, each imported product detail page has an **Open original source page** link (Turkish: **Orijinal kaynak sayfasını aç**). It opens a new tab and shows the original model/part label, plus the catalogue entry number when available. Some parts and capacity groups share a source page; use that label to locate the matching entry.

`src/lib/source-review.ts` joins the neutral product ID to the original source using the ignored `.local/catalogue-provenance/presentation-map.json` and `reference-products.json` records. The retained products keep their saved source links; the archive preserves the full original provenance. This is an editorial aid only: it does not modify source information or grant image-reuse rights.

The panel is automatically excluded from every production build (`import.meta.env.DEV`), including Cloudflare Pages. Source URLs and private provenance are not copied back into the public content dataset. Missing private files simply hide the local panel. Remove the ProductDetail panel and `getSourceReview` call when the review is finished.

## Repository publishing

Sanity Free is now the default content source. The signed-in editor is https://technicsan-content.sanity.studio/; see [SANITY-EDITOR.md](SANITY-EDITOR.md). It holds the published families, products, guides and contact settings. `CONTENT_SOURCE=repository` remains a recovery mode using the retained local snapshots, with the same live validation as Sanity. It does not automatically receive CMS edits. The live site uses Formspree for enquiries. The Cloudflare challenge settings apply only to the unused native backend. Keep website deployment manual. Review builds are entirely `noindex`, and production releases approved pages individually. See [SEO release](SEO-RELEASE.md).
