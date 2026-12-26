import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const record = fileURLToPath(new URL('../src/data/page-dates.json', import.meta.url));

/** Identify a page by its title, description and visible main text, ignoring markup and scripts. */
export function contentFingerprint(html) {
  const title = html.match(/<title>([^<]*)/)?.[1] ?? '';
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '';
  const text = main
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return createHash('sha256')
    .update(JSON.stringify([title, description, text]))
    .digest('hex')
    .slice(0, 16);
}

/** Return the recorded date only while the page still has the content it was recorded for. */
export function lastModified(dates, path, html) {
  const entry = dates[path];
  return entry && entry.content === contentFingerprint(html) ? entry.lastmod : undefined;
}

export const readPageDates = async () => JSON.parse(await readFile(record, 'utf8'));

/** Date new or changed indexable pages, keep unchanged dates and drop pages that left search. */
export function updatePageDates(dates, pages, today) {
  return Object.fromEntries(
    [...pages]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([path, html]) => [
        path,
        {
          lastmod: lastModified(dates, path, html) ?? today,
          content: contentFingerprint(html),
        },
      ]),
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = (await readdir('dist', { recursive: true })).filter((f) => f.endsWith('.html'));
  const pages = [];
  for (const file of files) {
    const html = await readFile(`dist/${file}`, 'utf8');
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    if (canonical && html.includes('content="index,follow"'))
      pages.push([new URL(canonical).pathname, html]);
  }
  if (!pages.length) throw new Error('Run a search release build before recording page dates.');
  const before = await readPageDates();
  const after = updatePageDates(before, pages, new Date().toISOString().slice(0, 10));
  await writeFile(record, JSON.stringify(after, null, 2) + '\n');
  for (const [path, { lastmod, content }] of Object.entries(after))
    console.log(
      `${before[path]?.content === content ? 'unchanged' : 'dated    '} ${lastmod} ${path}`,
    );
}
