# TECHNICSAN product catalogue

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Professional buyers in export markets looking for cement bulkers, LPG equipment, compressors, mixers, silos, or fuel tankers and storage tanks. Visitors browse product types, describe their application and contact sales. Company staff maintain localized content.

## Product Purpose

An export-focused portfolio and catalogue for Ankara-based TECHNICSAN. English is the default, with French Home and Contact in the first localization release. Spanish, Ukrainian, and Russian are next as content is reviewed. Help visitors explore the six product types and submit relevant sales enquiries.

## Operating Context

The six fixed types, in order, are Cement bulker, LPG catalog, Compressors, Mixers, Silos, and Fuel Tankers & Storage Tanks. Pressure is the central brand idea. Do not add construction machinery categories or revive the old new/used browsing routes. Product pages support genuine photographs, specifications and brochures; until supplied they display honest placeholders and buyer requirements, without invented figures or stock claims. Routes use `/en/products/` and `/en/categories/`. Retired Turkish URLs redirect to English pages.

## Capabilities and Constraints

Astro and TypeScript render public pages; Sanity manages content; Cloudflare Pages hosts the site; Formspree handles enquiries. The D1 and Resend backend in the repository is optional and unused. Keep development within free tiers and do not create paid services automatically. Maintain existing catalogue filters, articles, accessible forms, language equivalents, metadata, and deployment gates when changing the homepage.

The owner supplied the TECHNICSAN logo and “OUR PRESSURE. YOUR TREASURE.” signature. Exact company/legal details, contacts, actual products and their photographs remain to be verified. Do not invent business claims, measurements, authorised dealership relationships, prices, certifications or customer endorsements. Some mixers and silos may have different operating principles; the pressure-led identity does not establish a pressure rating for any product.

## Brand Commitments

The user selected the second homepage proposal, Machine Theatre, on 2026-10-20. No decorative arrows or terminal full stops in titles. Specific visual implementation belongs in DESIGN.md.

The selected steel reveal now opens onto TECHNICSAN's pressure artwork and wordmark. The user explicitly requested a 3–4-second introduction on the first visit, implemented as 3.5 seconds once per session. Preserve immediate dismissal, reduced-motion skipping and fail-safe access when scripts, media or storage fail.

## Evidence on Hand

The approved product scope is recorded in the conversation and in `src/data/product-types.ts`. README.md and docs/ describe the implementation. Sanity holds the published products. `src/data/sample.ts` assembles the recovery catalogue from `src/data/catalogue-products.json` and `src/data/fuel-products.ts`. Source URLs and image credits are retained in the ignored private archive. Public records keep technical and image-permission review states. Company details, supply availability, technical review and image reuse permissions remain unverified. Photographs containing third-party branding are withheld and replaced with labelled placeholders.

## Product Principles

- Make equipment browsing and contact direct and readable
- Keep English URLs stable and link to published localized equivalents
- Distinguish examples from verified sales information
- Keep content crawlable and measure search visibility without promising rankings

## Accessibility & Inclusion

WCAG 2.2 AA is the release target. Preserve keyboard navigation, visible focus, readable mobile layouts, sufficient contrast, reduced-motion support, and native form controls.
