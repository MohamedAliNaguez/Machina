/**
 * Opens every sitemap page on a phone and a desktop screen and fails on script errors, missing files,
 * sideways scrolling, a wrong language or English text left on a French or Spanish page after its scripts have run.
 * Checks the finished build in dist, or the live site with --live. Enquiries and analytics are blocked.
 */
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const live = process.argv.includes('--live');
const site = 'https://technicsan.com';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
};
let origin = site;
let server;
if (!live) {
  server = createServer(async (request, response) => {
    let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path.includes('..')) return response.writeHead(400).end();
    if (path.endsWith('/')) path += 'index.html';
    try {
      const body = await readFile(`dist${path}`);
      response.writeHead(200, {
        'content-type': types[extname(path)] ?? 'application/octet-stream',
      });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
}
const sitemap = live
  ? await (await fetch(`${site}/sitemap.xml`)).text()
  : await readFile('dist/sitemap.xml', 'utf8');
const path = (address) => new URL(address).pathname;
const pages = [...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)].map((entry) => ({
  path: path(entry[1]),
  english: entry[2].match(/hreflang="en" href="([^"]+)"/)?.[1],
}));
if (!pages.length) throw new Error('The sitemap is empty. Run a release build first.');

const problems = [];
const texts = new Map(pages.map((page) => [page.path, new Set()]));
const readText = () => {
  const found = new Set();
  const skip = 'script,style,noscript,template,[lang="en"],.languages';
  const add = (text) => /\p{L}{3}/u.test(text) && found.add(text.replace(/\s+/g, ' ').trim());
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode())
    if (!walker.currentNode.parentElement?.closest(skip)) add(walker.currentNode.data);
  for (const element of document.querySelectorAll('[aria-label],[title],[placeholder],[alt]'))
    if (!element.closest(skip))
      for (const name of ['aria-label', 'title', 'placeholder', 'alt'])
        add(element.getAttribute(name) ?? '');
  return [...found];
};
// Use the installed Edge, as site:publish does, so no Playwright browser download is needed.
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || (existsSync(edge) ? edge : undefined),
});
const work = pages.flatMap((page) => [390, 1440].map((width) => ({ page, width })));
async function check() {
  for (let next = work.shift(); next; next = work.shift()) {
    const { page: entry, width } = next;
    const report = (problem) => problems.push(`${entry.path} at ${width}px: ${problem}`);
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
    });
    await context.route(/formspree\.io|cloudflareinsights|\/cdn-cgi\/rum/, (route) =>
      route.abort(),
    );
    const page = await context.newPage();
    page.on('pageerror', (error) => report(`script error: ${error.message}`));
    page.on('response', (response) => {
      if (response.status() >= 400) report(`HTTP ${response.status()} for ${response.url()}`);
    });
    try {
      await page.goto(origin + entry.path, { waitUntil: 'load' });
      await page.evaluate(async () => {
        for (const image of document.images) image.loading = 'eager';
        for (let y = 0; y < document.body.scrollHeight; y += 1500) {
          scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 25));
        }
      });
      await page.waitForTimeout(250);
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        headings: document.querySelectorAll('h1').length,
        language: document.documentElement.lang,
        robots: document.querySelector('meta[name="robots"]')?.content,
      }));
      if (state.overflow > 0) report(`${state.overflow}px wider than the screen`);
      if (state.headings !== 1) report(`${state.headings} main headings`);
      if (state.language !== entry.path.slice(1, 3)) report(`language is ${state.language}`);
      if (state.robots !== 'index,follow') report(`search directive is ${state.robots}`);
      for (const text of await page.evaluate(readText)) texts.get(entry.path).add(text);
    } catch (error) {
      report(error.message.split('\n')[0]);
    }
    await context.close();
  }
}
await Promise.all(Array.from({ length: 6 }, check));
await browser.close();
server?.close();

// Names, codes and figures that read the same in English and French or Spanish.
const shared =
  /^(?:(?:© ?\d* ?)?TECHNICSAN\b.*|(?:BNB|DN|EN|AD|ASTM|HL|S\d{3})[\w\s./,-]*|WhatsApp|Menu|Guides|Contact|Silos|Material|[^@\s]+@\S+|.*protected\]?|[^\p{L}]*(?:mm|kg|bar|min|tonnes)?[^\p{L}]*)$/u;
let compared = 0;
for (const page of pages.filter((entry) => !entry.path.startsWith('/en/'))) {
  if (!page.english) {
    problems.push(`${page.path}: no English equivalent in the sitemap`);
    continue;
  }
  const english = texts.get(path(page.english));
  for (const text of texts.get(page.path)) {
    compared++;
    if (english?.has(text) && !shared.test(text))
      problems.push(`${page.path}: still English: ${text}`);
  }
}
if (problems.length) {
  console.error(`Page check failed (${problems.length}):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(
  `Page check passed: ${pages.length} pages on phone and desktop, ${compared} French and Spanish texts compared with English.`,
);
