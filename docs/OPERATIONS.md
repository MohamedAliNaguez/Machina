# Operations and deployment

## Current Cloudflare deployment

The live site is the Cloudflare Pages project `technicsan`, served at https://technicsan.com with managed HTTPS. The domain is registered at Namecheap, and Cloudflare manages its DNS. [Company email](#company-email) runs on Zoho Mail. Formspree handles sales enquiries. Complete pages are open to search in English, French and Spanish. See [SEO release](SEO-RELEASE.md) for the search rules and the [migration record](CLOUDFLARE-MIGRATION.md) for the hosting history.

`npm run site:publish` translates nothing by itself, but it publishes Sanity and code changes and stops if French or Spanish text is missing. See [Automatic translating and publishing](PUBLISHING.md). Pushing to GitHub on its own runs the **Verify website** checks only.

### Deploy by hand

Use these steps only if `npm run site:publish` cannot run.

1. Run the checks in [SEO release](SEO-RELEASE.md#verification) and note the current production deployment ID, so you can roll back to it.
2. Run `npm run cloudflare:build`. It reads published Sanity content, checks the approved search paths and builds `dist`.
3. Compare the sitemap and pages with the previous release.
4. Run `npm run cloudflare:deploy -- --skip-build` to publish that verified build.
5. Run `npm run seo:audit -- --live`, then check redirects, representative pages and the enquiry form with delivery stubbed.

The manual GitHub workflow **Deploy TECHNICSAN to Cloudflare** runs the same build and deployment. It first runs the website checks, including the browser tests, and publishes only if they pass. Local deployment has no such gate, so run the checks in step 1 yourself. The workflow uses the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. The migration record gives the token an expiry date of 23 February 2027, so renew it before then. Local deployment uses the signed-in Wrangler account. Check it with `npx wrangler whoami`.

### Roll back

1. In the Cloudflare dashboard, open **Workers & Pages → technicsan → Deployments**.
2. Use the rollback target in `.local/releases/live-problem.txt` or the last verified deployment in `.local/releases/latest.json`. Confirm the target in Cloudflare is a successful **production** deployment and matches the saved URL or deployment ID. Preview deployments are ineligible.
3. Open that deployment's menu, choose **Rollback to this deployment**, and confirm. Check that Cloudflare shows the intended deployment serving production.
4. Run `npm run seo:audit -- --live` and `npm run site:check -- --live`. Check the main pages and quote links. If Sanity changed during the release, compare the restored sitemap to the previous artifact as well. The audit may report a difference against newer published content.
5. Once the recovery is confirmed, record it in shared memory and archive `live-problem.txt` under a dated name in `.local/releases/`. Leave `latest.json` in place. Subsequent releases are blocked while the incident file exists.

A rollback restores the website files only. It does not restore Sanity content, DNS, Cloudflare zone settings or anything sent to Search Console. To take the site offline for a short time instead, use the [website status control](WEBSITE-STATUS.md). See [Cloudflare Pages rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/).

## Sales enquiries

The hosted sales form uses the company Formspree form **TECHNICSAN Sales Enquiries**. Its workflow sends a notification to the verified **hi@technicsan.com** recipient for each submission. The public form ID lives in `src/data/enquiry-delivery.json`. Keep credentials out of the site and repository. Monitor the Free plan submission allowance in the company Formspree account.

The website validates the form, posts over HTTPS to Formspree with a JSON response, and only acknowledges a successful provider response. Product name, product ID, language and a submission reference accompany the enquiry. The email field becomes the notification Reply-To when provided; phone-only enquiries omit an empty email field. Errors preserve the visitor's entries and allow a deliberate retry; the reference stays stable for unchanged retries to help identify duplicates. Formspree owns delivery and storage; the site's D1 outbox/retry worker is not involved in hosted submissions. With JavaScript disabled, the form posts to Formspree's hosted flow. Provider success confirms acceptance, not mailbox delivery.

Keep Formshield enabled in Formspree settings. CAPTCHA is currently disabled by the provider's default; changing to an inline CAPTCHA later requires the corresponding integration and a verified end-to-end check. Do not disable a protection to make a test pass. If the provider quota or network fails, the site must display an error and preserve the form. Direct phone/email/WhatsApp links remain available. Verify the form recipient and test delivery after changing the provider settings.

The local development API remains available for testing with invented data and sends no email. Draft-editor previews cannot use the live endpoint. To disable hosted sending, set `PUBLIC_FORMSPREE_FORM_ID` to an empty value and rebuild; an invalid nonempty ID fails the build. Adding live sales enquiries does not approve product facts or complete the company privacy review. The form and privacy page disclose Formspree processing; the full company notice remains under review.

The phone field pairs a native country-code selector with the number input. Türkiye (+90) is the default; country names are localised in the page language. `libphonenumber-js/min` supplies dialling metadata and converts selected-country national numbers into international format in both browser and local/backend validation. Pasted `+` or `00` international numbers are recognised without duplicating a prefix; email-only enquiries keep the phone empty. Provider errors preserve the chosen country and number, and a successful submission resets the country to Türkiye. Local form submissions store the normalised number. No IP lookup or external country-selection service is used.

## Company email

Email for technicsan.com runs on Zoho Mail. These records in Cloudflare DNS support it:

| Record      | Name                             | Purpose                                                                    |
| ----------- | -------------------------------- | -------------------------------------------------------------------------- |
| MX          | `technicsan.com`                 | Delivers incoming mail to `mx.zoho.com`, `mx2.zoho.com` and `mx3.zoho.com` |
| TXT (SPF)   | `technicsan.com`                 | `v=spf1 include:zohomail.com ~all` allows Zoho to send for the domain      |
| TXT (DKIM)  | `zoho._domainkey.technicsan.com` | Public half of the key Zoho signs outgoing mail with                       |
| TXT (DMARC) | `_dmarc.technicsan.com`          | `v=DMARC1; p=none;` sets no enforcement                                    |

Keep a single SPF record. Before another service sends mail as `@technicsan.com`, add it to that record and keep the total at ten DNS lookups or fewer. Turn off DKIM signing in the Zoho admin console before removing or replacing its DNS record. A website rollback does not affect these records.

## Free development

Use `npm run dev`. Local API storage lives in `.local/enquiries.sqlite` and is ignored by Git. Only enter test data. No vendor account, email destination or billing setup is required. Astro telemetry is disabled for project scripts through an environment flag, without changing global machine settings.

## Previous GitHub Pages hosting (retired)

The site was hosted on GitHub Pages before the move to Cloudflare in November 2026. The old address redirects to technicsan.com, and the old workflow is kept at `deployment/github-pages.workflow.yml` for reference. Do not use it to deploy or roll back.

The website and the GitHub repository are both public. `noindex` does not restrict access. Git ignores private `.env`, `.local`, database, export, generated workspace and credential files.

## Optional native backend (not in use)

The repository also contains its own enquiry backend, built with Cloudflare Functions, D1, Resend and a retry Worker. Production does not use it. The sections from here to **Enquiry guarantees and failures** apply only if the company decides to replace Formspree.

### Local rehearsal

```sh
npm run build
npm run db:local
npm run local:cloudflare
```

The local-only zero UUID in `wrangler.toml` is a placeholder. These local commands do not create a cloud database. Set `.dev.vars` from the example and use `SITE_ORIGIN=http://localhost:4322` if that is the exact browser origin. Preview API responses explicitly state that no sales email was sent.

### Set it up on company accounts

1. Create a Cloudflare Pages project and a free-tier D1 database. Replace the database ID in both Wrangler files with that database's ID. No resources have been created automatically.
2. Apply the migration to that database with `npx wrangler d1 migrations apply machinery-enquiries --remote`. Confirm the account/database before any remote change.
3. Bind `DB` to Pages and the notification Worker. Store secrets with Cloudflare's secret mechanism, never in source or build-time public variables.
4. Pages build command: `npm ci && npm run build`; output: `dist`; Node version: 24. Set public site URL and Sanity variables from `.env.example` in the build environment.
5. For production enquiries configure `ENVIRONMENT=production`, exact HTTPS `SITE_ORIGIN`, `RESEND_API_KEY`, `SALES_EMAIL=hi@technicsan.com`, `FROM_EMAIL`, a randomly generated `RATE_LIMIT_SECRET` of at least 32 characters, and `TURNSTILE_SECRET_KEY`. Add the matching public site key to Sanity site settings. Configure the same notification settings on the retry Worker. Set a verified sender domain at Resend. The published mail/phone/WhatsApp links work independently of this future backend; adding a contact reference does not provision or verify the mailbox or sending domain.
6. Deploy the notification Worker with `npx wrangler deploy --config wrangler.notifications.toml`. It checks the durable outbox every five minutes and has no public operation endpoint.
7. Test storage, notifications and retries with approved test details. Set `PUBLIC_LAUNCH_READY=true` only after `npm run verify:launch`, content review and deployment checks pass. Rebuild to generate the indexable sitemap. Use preview environments with separate data and secret scopes.

Provider billing remains a separate human decision; never enable paid plans automatically.

### Enquiry guarantees and failures

The endpoint accepts JSON with name, email or phone, message, language and optional stable machine ID. It requires an exact same-origin header and a UUID `Idempotency-Key`. It rejects oversize bodies and invalid fields. It allows five new requests per ten-minute IP-hash bucket, uses a honeypot and verifies production Turnstile tokens/hostname.

Acknowledgement means a durable enquiry record exists. A retry using the same key and payload returns the existing reference; a changed payload with that key returns 409. Email runs after storage. Notification claims use a ten-minute lease and a stable Resend idempotency key. Backoff is exponential with a maximum of five attempts, all within the provider's idempotency window under normal operation. Provider outages longer than that window need manual review before redispatching.

Check pending/failed notifications in the company Cloudflare console (operator access required). Log only references/status, not contact data. Failed notification records remain stored, never silently deleted. Inspect records with status `failed`; resolve provider issues, confirm whether delivery occurred, and only then reset a record to `pending`, attempts to zero and next-attempt time to now. No public retry endpoint exists. Monitor failed deployments, outbox failures and enquiry service errors through the company's chosen operator alerts; no external alert destination is configured.

The retry job removes expired rate-limit hashes. Enquiry retention/deletion must follow the company's approved policy; no destructive retention schedule is invented here. The placeholder privacy notice must be replaced before accepting live personal information.

## Publishing and authenticated previews

Sanity content is read when the site is built, so a published change appears on the website after the next `npm run site:publish`. The site never exposes a CMS token to the browser. If a build fails, the last successful deployment stays live.

The Studio Bilingual preview reads the authenticated displayed document; it does not publicly fetch drafts. For full-site draft builds use `SANITY_PREVIEW=true`, a least-privilege server/build `SANITY_READ_TOKEN`, and `PUBLIC_LAUNCH_READY=false`. Restrict the preview host with Cloudflare Access before deployment. Never put draft builds on the production domain. Search directives do not provide confidentiality.

## Backups and recovery

Before a release, retain the successful Git revision and Cloudflare deployment ID. Follow [Roll back](#roll-back) to restore an earlier website version.

`npm run content:export` downloads authenticated Sanity documents to ignored `exports/`. For a complete archive including assets, use the authenticated Sanity CLI `sanity dataset export` from `studio/`, then restore with `sanity dataset import` into a separate test dataset. Verify machine counts, references, images and both languages before promoting recovered content. Store exports privately outside the repository. Do not import backups into production as a rehearsal.

If the optional native backend is ever used, for D1 use the company's Cloudflare export/recovery tools, keep the export encrypted and access restricted, and test restore into a separate database. This requires a real company account; cloud backup/rollback has not been executed in the unconfigured local preview.

## Monthly maintenance

Reserve 2–4 technical hours initially: check recent Formspree submissions and the plan allowance, run a test enquiry with the owner’s approval, review dependency changes, verify backups/recovery, inspect deployment failures and review performance/indexing. Inventory accuracy, article writing and translation review are separate recurring work.

## Excluding internal visits from Cloudflare Web Analytics

On each staff browser or device, open [Exclude this browser from Cloudflare Analytics](https://technicsan.com/analytics-preference/?cloudflare=off). The site stores the preference for one year or until the browser clears its site data. [Restore Cloudflare Analytics for this browser](https://technicsan.com/analytics-preference/?cloudflare=on) clears it. This preference applies to Cloudflare Web Analytics only. Cloudflare's geographic rules continue to apply.

The shared Playwright fixture blocks the analytics script and reporting requests. When running another kind of automated browser check against production, open the opt-out URL in that browser context before loading public pages.
