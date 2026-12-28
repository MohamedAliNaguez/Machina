/**
 * Search regression check. Reads every sitemap page, follows every internal link and file, and fails
 * on broken links, metadata, canonical, language, sitemap or structured data problems. It also lists
 * what changed since the previous run. Free, local and read-only.
 *
 *   npm run seo:check                 check the live site
 *   npm run seo:check -- --build      check the finished build in dist instead
 *   npm run seo:check -- --external   also test links to other websites
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { builtPages, checkPages, compareRuns, readPage, site } from './lib.mjs';

const build = process.argv.includes('--build');
const external = process.argv.includes('--external');
const agent = { 'user-agent': 'technicsan-seo-check' };
const request = async (address, method = 'GET') => {
  for (let attempt = 0; ; attempt++)
    try {
      return await fetch(address, {
        method,
        headers: agent,
        redirect: 'manual',
        signal: AbortSignal.timeout(20000),
      });
    } catch (error) {
      if (attempt) throw error;
    }
};
async function each(items, work, workers = 10) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (queue.length) await work(queue.shift());
    }),
  );
}

const sitemap = build
  ? await readFile('dist/sitemap.xml', 'utf8')
  : await (await request(`${site}/sitemap.xml`)).text();
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!listed.length) throw new Error('The sitemap is empty.');

const pages = [];
if (build) pages.push(...(await builtPages()));
else
  await each(listed, async (address) => {
    const response = await request(address);
    if (response.status === 200) pages.push(readPage(address, await response.text()));
  });
const { errors, warnings, inlinks } = checkPages(pages, listed);

// Every internal link and file on the listed pages, with the first page that uses it.
const targets = new Map();
const outside = new Map();
for (const page of pages.filter(({ address }) => listed.includes(address)))
  for (const address of [...page.links, ...page.files])
    if (address.startsWith(site)) targets.set(address, targets.get(address) ?? page.address);
    else if (/^https?:/.test(address)) outside.set(address, outside.get(address) ?? page.address);
let tested = 0;
await each(targets, async ([address, source]) => {
  const { pathname } = new URL(address);
  // Cloudflare turns its email protection link into a working address in the browser.
  if (pathname.startsWith('/cdn-cgi/')) return;
  tested++;
  if (build) {
    const file = `dist${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`;
    if (!(await stat(decodeURI(file)).catch(() => false)))
      errors.push(`${source}: broken link ${pathname}`);
    return;
  }
  const { status } = await request(address, 'HEAD').catch(() => ({ status: 'no answer' }));
  if (status !== 200) errors.push(`${source}: link ${pathname} answers ${status}`);
});
if (external)
  await each(outside, async ([address, source]) => {
    // WhatsApp and some suppliers refuse automated visits, so these are only warnings.
    const { status } = await request(address).catch(() => ({ status: 'no answer' }));
    if (status === 404 || status === 410 || status === 'no answer')
      warnings.push(`${source}: outside link ${address} answers ${status}`);
  });
if (!build) {
  const robots = await (await request(`${site}/robots.txt`)).text();
  if (!robots.includes(`Sitemap: ${site}/sitemap.xml`) || /^Disallow:\s*\/\s*$/m.test(robots))
    errors.push('robots.txt blocks the site or does not name the sitemap');
  const missing = await request(`${site}/this-page-does-not-exist/`);
  if (missing.status !== 404) errors.push(`unknown addresses answer ${missing.status}, not 404`);
}

const run = Object.fromEntries(
  pages
    .filter(({ address }) => listed.includes(address))
    .sort((a, b) => (a.address < b.address ? -1 : 1))
    .map((page) => [
      page.address,
      {
        title: page.titles[0],
        description: page.descriptions[0],
        heading: page.headings[0],
        words: page.words,
        inlinks: inlinks.get(page.address),
      },
    ]),
);
await mkdir('.local/seo-check', { recursive: true });
const record = `.local/seo-check/${build ? 'build' : 'live'}.json`;
const before = JSON.parse(await readFile(record, 'utf8').catch(() => 'null'));
const changes = before ? compareRuns(before.pages, run) : [];
await writeFile(
  record,
  JSON.stringify(
    { date: new Date().toISOString(), errors, warnings, changes, pages: run },
    null,
    2,
  ),
);

const print = (title, items) =>
  items.length &&
  console.log(`\n${title} (${items.length})\n${items.map((i) => `- ${i}`).join('\n')}`);
print('Problems', errors);
print('Worth a look', warnings);
print(`Changed since ${before?.date.slice(0, 10)}`, changes);
console.log(
  `\n${errors.length ? 'Search check failed' : 'Search check passed'}: ${listed.length} pages, ${tested} internal links and files (${build ? 'build' : 'live site'}).`,
);
process.exitCode = errors.length ? 1 : 0;
