import assert from 'node:assert/strict';
import { repositoryContent } from '../src/data/repository';
import { addRepositoryListings, applyOwnerApproval, validateContent } from '../src/lib/content';
import { applyPhotoReview } from '../src/data/photo-review';
import { validateEnquirySetup } from '../src/lib/launch-enquiries';
import { sanityConfig, sanityContentQuery } from '../src/lib/sanity';
import { searchReleasePages } from '../src/lib/seo';
import { verifySearchTransport } from '../src/lib/search-transport';
import delivery from '../src/data/enquiry-delivery.json';
import type { Content } from '../src/lib/types';
try {
  process.loadEnvFile();
} catch {}
const env = process.env;
const auditOnly = process.argv.includes('--audit');
const printApprovedPaths = process.argv.includes('--approved-paths');
const log = printApprovedPaths ? console.error : console.log;
let content: Content;
if (env.CONTENT_SOURCE === 'repository') content = repositoryContent;
else {
  const project = env.SANITY_PROJECT_ID || sanityConfig.projectId;
  const dataset = env.SANITY_DATASET || sanityConfig.dataset;
  if (!/^[a-z0-9]+$/.test(project)) throw new Error('Valid Sanity project required.');
  const endpoint = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${encodeURIComponent(dataset)}`,
  );
  endpoint.searchParams.set('perspective', 'published');
  endpoint.searchParams.set('query', sanityContentQuery);
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(20000) });
  if (!response.ok)
    throw new Error(
      `Content verification failed (${response.status}). No sample substitution used.`,
    );
  content = (await response.json()).result;
  // Judge the same photos and specifications the website shows.
  addRepositoryListings(content);
  content.machines = applyPhotoReview(content.machines);
}
validateContent(content, false);
content = applyOwnerApproval(content);
const pages = searchReleasePages(content);
const eligible = pages.filter((p) => !p.issues.length);
log(`Search readiness: ${eligible.length}/${pages.length} editorial pages eligible by content.`);
for (const page of pages)
  log(
    `${page.issues.length ? 'PENDING' : 'READY'} ${page.path}${page.issues.length ? ': ' + page.issues.join('; ') : ''}`,
  );
if (!auditOnly) {
  const origin = env.PUBLIC_SITE_URL || '';
  if (origin !== 'https://technicsan.com' || env.SANITY_PREVIEW === 'true')
    throw new Error('Search release requires the production HTTPS origin and published content.');
  const enquiryProvider = validateEnquirySetup({
    hosting: env.PUBLIC_HOSTING || '',
    provider: env.PUBLIC_ENQUIRY_PROVIDER,
    formId: env.PUBLIC_FORMSPREE_FORM_ID ?? delivery.formspreeFormId,
  });
  validateContent(content, true, { enquiryProvider });
  if (!eligible.length)
    throw new Error(
      'No approved pages are ready for search. Complete the Studio readiness checks first.',
    );
  await verifySearchTransport(origin);
  log(
    `Release preflight passed for ${eligible.length} pages. No email was sent. Verify inbox delivery, recovery and URL Inspection after deployment.`,
  );
}
if (printApprovedPaths) console.log(JSON.stringify(eligible.map(({ path }) => path)));
if (process.argv.includes('--live')) {
  const origin = 'https://technicsan.com';
  const address = (path: string) => new URL(path, origin).href;
  const read = async (path: string) => {
    const response = await fetch(address(path), {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200, `Expected HTTP 200 at ${path}`);
    return {
      html: await response.text(),
      robotsHeader: response.headers.get('X-Robots-Tag') || '',
    };
  };
  const [{ html: sitemap }, { html: robots }] = await Promise.all([
    read('/sitemap.xml'),
    read('/robots.txt'),
  ]);
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((entry) => entry[1]);
  assert.deepEqual(
    listed.sort(),
    eligible.map(({ path }) => address(path)).sort(),
    'Live sitemap differs from published search approvals',
  );
  assert.match(robots, /^Allow:\s*\/\s*$/m, 'Live robots.txt must allow crawling');
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m, 'Live robots.txt blocks all crawling');
  assert.ok(
    robots.split(/\r?\n/).includes(`Sitemap: ${address('/sitemap.xml')}`),
    'Live robots.txt must link to the canonical sitemap',
  );
  const publicPages = pages.filter(({ locale, issues }) => locale === 'en' || !issues.length);
  for (let start = 0; start < publicPages.length; start += 6) {
    await Promise.all(
      publicPages.slice(start, start + 6).map(async ({ path, issues }) => {
        const { html, robotsHeader } = await read(path);
        assert.equal(
          html.match(/<link rel="canonical" href="([^"]+)"/)?.[1],
          address(path),
          `Incorrect live canonical: ${path}`,
        );
        assert.equal(
          html.match(/<meta name="robots" content="([^"]+)"/)?.[1],
          issues.length ? 'noindex,follow' : 'index,follow',
          `Incorrect live robots directive: ${path}`,
        );
        if (!issues.length)
          assert.doesNotMatch(
            robotsHeader,
            /\b(?:noindex|none)\b/i,
            `Live header blocks an approved page: ${path}`,
          );
      }),
    );
  }
  log(
    `Live search verification passed: ${publicPages.length} editorial pages and ${listed.length} sitemap URLs.`,
  );
}
