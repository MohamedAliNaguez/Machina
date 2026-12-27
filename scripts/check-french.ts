/**
 * Compares the finished French pages with the English ones and fails when a page, or any text on it,
 * has no French yet. Use --list to print the missing text as JSON, ready to translate.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { frenchText } from '../src/lib/french-text';
import { decodeHtml, visibleText } from '../src/lib/french-html';
import { contentFingerprint } from './page-dates.mjs';

const list = process.argv.includes('--list');
const pages = async (locale: string) =>
  Promise.all(
    (await readdir(`dist/${locale}`, { recursive: true }))
      .map((file) => `dist/${locale}/${file.replaceAll('\\', '/')}`)
      .filter((file) => file.endsWith('.html'))
      .map(async (file) => ({ file, html: await readFile(file, 'utf8') })),
  );
const text = (html: string) => {
  const body = html
    .slice(html.indexOf('<body'))
    .replace(/<div[^>]*class="languages"[\s\S]*?<\/div>/, '');
  const head = [
    html.match(/<title>([^<]+)/)?.[1].replace(/ \| TECHNICSAN$/, ''),
    ...[
      ...html.matchAll(
        /<meta (?:name|property)="[^"]*(?:description|image:alt)" content="([^"]*)"/g,
      ),
    ].map((match) => match[1]),
  ].map((value) => decodeHtml(value ?? ''));
  const data: string[] = [];
  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  ))
    JSON.stringify(JSON.parse(json), (key, value) => {
      if (typeof value === 'string' && /^(?:name|headline|description|value)$/.test(key))
        data.push(value.replace(/ \| TECHNICSAN$/, ''));
      return value;
    });
  return [...visibleText(body), ...head, ...data];
};
const english = (await pages('en')).filter(({ html }) => !/http-equiv="refresh"/.test(html));
const french = await pages('fr');
const problems = english
  // Brands has nothing to show yet and stays out of search.
  .filter(
    ({ file, html }) => file !== 'dist/en/brands/index.html' && !/<a [^>]*lang="fr"/.test(html),
  )
  .map(({ file }) => `No French page for ${file}`);
for (const { file, html } of french.filter(({ file }) => file.startsWith('dist/fr/guides/')))
  for (const [, source] of html.matchAll(/<figure>[\s\S]*?<img[^>]*?\ssrc="([^"]+)"/g))
    if (!source.includes('/images/guides/fr/'))
      problems.push(`${file}: draw the French version of the figure ${source}`);
// French family pages have their own text, so a change to the English page has to be reviewed by hand.
const reviewFile = 'src/data/french/reviewed-families.json';
if (process.env.PUBLIC_LAUNCH_READY === 'true' || process.argv.includes('--reviewed')) {
  const current = Object.fromEntries(
    english
      .filter(({ file }) => file.startsWith('dist/en/categories/'))
      .map(({ file, html }) => [file.split('/')[3], contentFingerprint(html)])
      .sort(),
  );
  if (process.argv.includes('--reviewed')) {
    await writeFile(reviewFile, JSON.stringify(current, null, 2) + '\n');
    console.log(`Recorded the ${Object.keys(current).length} English family pages as reviewed.`);
  } else {
    const reviewed = JSON.parse(await readFile(reviewFile, 'utf8'));
    for (const [family, fingerprint] of Object.entries(current))
      if (reviewed[family] !== fingerprint)
        problems.push(
          `The English ${family} page changed: update its French text in src/data/french-catalogue.ts, then run npm run french:check -- --reviewed`,
        );
  }
}
const written = new Set(english.flatMap(({ html }) => text(html)));
const missing = new Map<string, string>();
for (const { file, html } of french)
  for (const value of text(html))
    if (written.has(value) && frenchText(value) === undefined && !missing.has(value))
      missing.set(value, file);

if (list) console.log(JSON.stringify(Object.fromEntries(missing), null, 2));
else {
  problems.push(...[...missing].map(([value, file]) => `${file}: ${value}`));
  if (problems.length) {
    console.error(`French is incomplete (${problems.length}):\n${problems.join('\n')}`);
    process.exit(1);
  }
  console.log(`French check: ${french.length} pages, every text translated.`);
}
