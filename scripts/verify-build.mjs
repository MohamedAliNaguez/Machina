import { readdir, readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { unusedProductImages } from './product-images.mjs';
try {
  process.loadEnvFile();
} catch {}
async function walk(dir) {
  return (
    await Promise.all(
      (await readdir(dir, { withFileTypes: true })).map((entry) =>
        entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`],
      ),
    )
  ).flat();
}
const files = (await walk('dist')).filter((file) => file.endsWith('.html'));
const documents = new Map(
  await Promise.all(files.map(async (file) => [file, await readFile(file, 'utf8')])),
);
const origin = process.env.PUBLIC_SITE_URL || 'http://localhost:4321';
const base = '/' + (process.env.PUBLIC_BASE_PATH || '').split('/').filter(Boolean).join('/');
const approvedPathsIndex = process.argv.indexOf('--approved-paths');
const stripBase = (path) =>
  base !== '/' && path.startsWith(base + '/') ? path.slice(base.length) : path;
let checkedLinks = 0;
const indexed = new Set();
const seenMetadata = { title: new Map(), description: new Map() };
async function verifyLocalReference(reference, file) {
  const deployedPath = new URL(reference.replace(/&amp;/g, '&'), origin).pathname;
  if (base !== '/')
    assert.ok(
      deployedPath.startsWith(base + '/'),
      `Unprefixed repository URL from ${file}: ${deployedPath}`,
    );
  const pathname = stripBase(deployedPath);
  const target = `dist${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`;
  assert.ok(await stat(target).catch(() => false), `Broken link from ${file}: ${pathname}`);
  checkedLinks++;
}
assert.ok(
  !files.some((file) => file.startsWith('dist/design/')),
  'Design review routes shipped to production',
);
assert.ok(!files.some((file) => file.startsWith('dist/tr/')), 'Retired Turkish HTML shipped');
assert.deepEqual(await unusedProductImages(), [], 'Unused product images shipped to production');
const rootHtml = documents.get('dist/index.html');
assert.ok(rootHtml?.includes('/en/'), 'The domain root must lead to English');
for (const [file, html] of documents) {
  assert.match(html, /<title>.+<\/title>/, `Title missing: ${file}`);
  if (file === 'dist/index.html') continue;
  const redirect = html.match(/http-equiv="refresh" content="0;url=([^\"]+)"/);
  if (redirect) {
    const target = new URL(redirect[1], origin);
    const pathname = stripBase(target.pathname);
    const destination = `dist${pathname.endsWith('/') ? pathname : pathname + '/'}index.html`;
    assert.equal(target.origin, new URL(origin).origin, `External redirect: ${file}`);
    assert.ok(documents.has(destination), `Missing redirect destination: ${file}`);
    assert.notEqual(destination, file, `Self redirect: ${file}`);
    assert.ok(
      html.includes(`rel="canonical" href="${target.href}"`),
      `Redirect canonical missing: ${file}`,
    );
    assert.match(html, /name="robots" content="noindex"/, `Redirect is indexable: ${file}`);
    checkedLinks++;
    continue;
  }
  const titles = [...html.matchAll(/<title>([^<]+)<\/title>/gi)];
  const descriptions = [...html.matchAll(/<meta name="description" content="([^"]+)"/gi)];
  assert.equal(titles.length, 1, `Expected a single non-empty title: ${file}`);
  assert.equal(descriptions.length, 1, `Expected a single non-empty description: ${file}`);
  const language = html.match(/<html lang="([^"]+)"/)?.[1];
  assert.ok(language, `Document language missing: ${file}`);
  for (const [field, value] of [
    ['title', titles[0][1]],
    ['description', descriptions[0][1]],
  ]) {
    const normalized = value.trim().replace(/\s+/g, ' ').toLowerCase();
    assert.ok(normalized, `Empty ${field}: ${file}`);
    const key = `${language}:${normalized}`;
    const previous = seenMetadata[field].get(key);
    assert.ok(!previous, `Duplicate ${field}: ${previous} and ${file}`);
    seenMetadata[field].set(key, file);
  }
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(headings.length, 1, `Expected one page heading: ${file}`);
  for (const heading of headings) {
    assert.doesNotMatch(heading[1], /<script\b/i, `Executable script inside page heading: ${file}`);
  }
  assert.doesNotMatch(
    html,
    /tedsan|confidence|ünal|unal-|nt[ -]?makin|gaslin|tricon|blackmer/i,
    `Third-party company name in public page: ${file}`,
  );
  const canonicals = [...html.matchAll(/rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonicals.length, 1, `Expected one canonical: ${file}`);
  const canonical = canonicals[0][1];
  const path = file === 'dist/404.html' ? '/404/' : file.slice(4, -'index.html'.length);
  assert.equal(
    canonical,
    new URL((base === '/' ? '' : base) + path, origin).href,
    `Incorrect canonical: ${file}`,
  );
  assert.ok(
    html.includes(`property="og:url" content="${canonical}"`),
    `Open Graph URL mismatch: ${file}`,
  );
  assert.match(
    html,
    /property="og:image" content="https?:\/\//,
    `Absolute social image missing: ${file}`,
  );
  assert.match(
    html,
    /property="og:image:alt" content="[^"]+"/,
    `Social image description missing: ${file}`,
  );
  assert.match(
    html,
    /name="twitter:card" content="summary_large_image"/,
    `Social card type missing: ${file}`,
  );
  for (const [image] of html.matchAll(/<img\b[^>]*>/gi))
    assert.match(image, /\salt(?:\s|=|>)/, `Image alt attribute missing: ${file}`);
  for (const [, responsiveSources] of html.matchAll(/\s(?:image)?srcset="([^"]*)"/gi)) {
    const localCandidates = responsiveSources.matchAll(
      /(?:^|,)\s*(\/(?!\/)[^\s,]+)\s+\d+(?:\.\d+)?[wx](?=\s*(?:,|$))/g,
    );
    for (const [, reference] of localCandidates) await verifyLocalReference(reference, file);
  }
  const robotsTags = [...html.matchAll(/<meta name="robots" content="([^"]+)"/gi)];
  assert.equal(robotsTags.length, 1, `Expected one robots directive: ${file}`);
  assert.match(robotsTags[0][1], /^(?:no)?index,follow$/, `Unexpected robots directive: ${file}`);
  const isIndexed = robotsTags[0][1] === 'index,follow';
  if (isIndexed) indexed.add(canonical);
  if (/dist\/(en\/products|tr\/urunler)\/index.html$/.test(file))
    assert.ok(!isIndexed, `Interactive catalogue must stay noindex: ${file}`);
  for (const script of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
    JSON.parse(script[1]);
  for (const [, reference] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g))
    await verifyLocalReference(reference, file);
  for (const link of html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) {
    const pathname = stripBase(new URL(link[2]).pathname);
    const other = documents.get(
      pathname === '/404/' || pathname === '/404.html'
        ? 'dist/404.html'
        : `dist${pathname.endsWith('/') ? pathname : `${pathname}/`}index.html`,
    );
    assert.ok(other, `Missing alternate: ${link[2]}`);
    assert.match(
      other,
      /name="robots" content="index,follow"/,
      `Alternate points to an excluded page: ${file}`,
    );
    if (link[1] !== 'x-default')
      assert.ok(
        other.includes(`rel="alternate" hreflang="${language}" href="${canonical}"`),
        `Non-reciprocal language link: ${file}`,
      );
  }
  if (process.env.PUBLIC_LAUNCH_READY !== 'true')
    assert.match(html, /content="noindex,follow"/, `Preview is indexable: ${file}`);
}
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  m[1].replaceAll('&amp;', '&'),
);
const listed = new Set(sitemapUrls);
assert.equal(sitemapUrls.length, listed.size, 'Sitemap contains repeated canonical URLs');
assert.deepEqual(listed, indexed, 'Sitemap must contain exactly the indexable canonical URLs');
const today = new Date().toISOString().slice(0, 10);
for (const [, date] of sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g))
  assert.ok(
    /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && date <= today,
    `Sitemap contains an invalid or future date: ${date}`,
  );
if (approvedPathsIndex !== -1) {
  const paths = JSON.parse(process.argv[approvedPathsIndex + 1]);
  const approved = new Set(paths.map((path) => new URL(path, origin).href));
  assert.deepEqual(listed, approved, 'Build search scope differs from published search approvals');
}
const robots = await readFile('dist/robots.txt', 'utf8');
assert.ok(
  process.env.PUBLIC_LAUNCH_READY === 'true'
    ? robots.includes('Allow: /\n') && !robots.includes('Disallow: /\n')
    : robots.includes('Disallow: /\n'),
  'Crawl rules do not match release mode',
);
console.log(
  `Built-site verification passed: ${files.length} pages, ${checkedLinks} internal link/asset references, valid JSON-LD and reciprocal language links.`,
);
