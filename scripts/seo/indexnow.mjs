/**
 * Tells Bing, Yandex and the other IndexNow search engines which pages changed. Google does not use it.
 *
 *   npm run seo:indexnow -- --since 2026-12-30          list the pages changed since that day
 *   npm run seo:indexnow -- --since 2026-12-30 --send   submit them
 *
 * Without --since it covers the whole sitemap. Submit a page only after a real change.
 */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = 'https://technicsan.com';
/** Public by design: the file of the same name on the website proves who sends the list. */
export const key = '2de0cd7acfdbab885ec88dc0dc29e465';

/** The IndexNow request for the pages in a sitemap, or for those changed since a date. */
export function submission(sitemap, since) {
  const pages = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
    address: entry.match(/<loc>([^<]+)/)[1].replaceAll('&amp;', '&'),
    changed: entry.match(/<lastmod>([^<]+)/)?.[1] ?? '',
  }));
  return {
    host: new URL(site).host,
    key,
    keyLocation: `${site}/${key}.txt`,
    urlList: pages.filter((page) => !since || page.changed >= since).map((page) => page.address),
  };
}

async function read(address) {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`${address} answered ${response.status}.`);
  return response.text();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const since = args.includes('--since') ? args[args.indexOf('--since') + 1] : undefined;
  if (args.includes('--since') && !/^\d{4}-\d{2}-\d{2}$/.test(since ?? ''))
    throw new Error('Give the date as YYYY-MM-DD.');
  const body = submission(await read(`${site}/sitemap.xml`), since);
  console.log(`${body.urlList.length} pages:\n${body.urlList.join('\n')}`);
  if (!args.includes('--send')) console.log('Not sent. Add --send to submit them.');
  else if (body.urlList.length) {
    if ((await read(body.keyLocation)).trim() !== key)
      throw new Error('The key file on the website does not hold the key.');
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    });
    console.log(`IndexNow answered ${response.status} ${response.statusText}.`);
    console.log(await response.text());
    // 200: received. 202: received, the key is still being checked.
    if (![200, 202].includes(response.status)) process.exitCode = 1;
  }
}
