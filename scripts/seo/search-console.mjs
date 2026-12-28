/**
 * Read a Search Console performance export and list where a page can earn more visits.
 *
 *   npm run seo:queries -- <folder>             folder holding Queries.csv, Pages.csv, Countries.csv
 *   npm run seo:queries -- <folder> <earlier>   also compare with an earlier export
 *
 * In Search Console: Performance > Export > Download CSV, then unzip. Keep exports in .local, because
 * this repository is public.
 */
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function readCsv(text) {
  const rows = [[]];
  for (const [, quoted, plain, end] of text
    .replace(/^\uFEFF/, '')
    .matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    rows.at(-1).push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    if (end === '') break;
    if (end !== ',') rows.push([]);
  }
  return rows
    .slice(1)
    .filter((row) => row.length >= 5)
    .map(([name, clicks, impressions, , position]) => ({
      name,
      clicks: Number(clicks),
      impressions: Number(impressions),
      position: Number(position),
    }));
}

const brand = /te(?:chnic|knik)\s?san/i;
const operator = /(?:^|\s)-?(?:site|intitle|inurl|filetype):|"\s*(?:or|and)\s*"/i;
// The family whose page should answer the query. The first match wins, so unloading compressors
// are found before bulkers, and bulkers before silos.
const families = [
  ['compressors', /compressor|compresseur|compresor|kompressor|blower/i],
  ['lpg-catalog', /\blpg\b|\bgpl\b|propane|vapori[sz]er|bobtail/i],
  ['cement-bulker', /bulker|silobas|cement (?:tanker|trailer)|citerne.*ciment|bulk cement/i],
  ['silos', /\bsilos?\b/i],
  ['mixers', /mixer|malaxeur|b[ée]toni[eè]re|toupie/i],
  ['fuel-tankers-and-storage', /fuel|diesel tank|carburant/i],
];
export const familyOf = (query) => families.find(([, pattern]) => pattern.test(query))?.[0];

/** Group real buyer searches by what would help them. Positions are Google's averages. */
export function opportunities(queries) {
  const ignored = queries.filter(({ name }) => operator.test(name));
  const branded = queries.filter(({ name }) => !operator.test(name) && brand.test(name));
  const buyers = queries
    .filter((query) => !ignored.includes(query) && !branded.includes(query))
    .map((query) => ({ ...query, family: familyOf(query.name) }))
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position);
  return {
    ignored,
    branded,
    buyers,
    noClicks: buyers.filter((q) => q.position <= 10 && q.impressions >= 20 && !q.clicks),
    nearly: buyers.filter((q) => q.position > 3 && q.position <= 30),
    far: buyers.filter((q) => q.position > 30),
    unmatched: buyers.filter((q) => !q.family),
  };
}

export function totalsByFamily(buyers) {
  const totals = {};
  for (const { family = 'no family', clicks, impressions, position } of buyers) {
    const total = (totals[family] ??= { searches: 0, clicks: 0, impressions: 0, sum: 0 });
    total.searches++;
    total.clicks += clicks;
    total.impressions += impressions;
    total.sum += position * impressions;
  }
  return Object.entries(totals)
    .map(([family, { sum, ...total }]) => ({
      family,
      ...total,
      position: total.impressions ? sum / total.impressions : 0,
    }))
    .sort((a, b) => b.impressions - a.impressions);
}

const table = (heading, rows) =>
  [`| ${heading.join(' | ')} |`, `|${' --- |'.repeat(heading.length)}`]
    .concat(
      rows.map((row) => `| ${row.map((v) => String(v).replaceAll('|', '\\|')).join(' | ')} |`),
    )
    .join('\n');

/** Markdown report. `read(name)` returns the rows of one exported file, or undefined. */
export function report(read, earlier) {
  const queries = read('Queries.csv');
  if (!queries) throw new Error('Queries.csv is missing from the export.');
  const found = opportunities(queries);
  const list = (rows) =>
    rows.length
      ? table(
          ['Search', 'Clicks', 'Impressions', 'Position', 'Equipment'],
          rows
            .slice(0, 25)
            .map((q) => [q.name, q.clicks, q.impressions, q.position.toFixed(1), q.family ?? '—']),
        )
      : 'None.';
  const part = (title, note, body) => `## ${title}\n\n${note}\n\n${body}`;
  const parts = [
    part(
      'Searches by equipment',
      `${found.buyers.length} buyer searches. Left out: ${found.branded.length} for the brand and ${found.ignored.length} that use search operators. Search Console hides rare searches, so these add up to less than its totals.`,
      table(
        ['Equipment', 'Searches', 'Clicks', 'Impressions', 'Average position'],
        totalsByFamily(found.buyers).map((f) => [
          f.family,
          f.searches,
          f.clicks,
          f.impressions,
          f.position.toFixed(1),
        ]),
      ),
    ),
    part(
      'Seen but not clicked',
      'First page, at least 20 impressions, no clicks. Rewrite the title and description.',
      list(found.noClicks),
    ),
    part(
      'Close to the first page',
      'Positions 3 to 30. Improve the page and link to it.',
      list(found.nearly),
    ),
    part(
      'Far from the first page',
      'Below position 30. These need a better page and links from other websites.',
      list(found.far),
    ),
    part(
      'No matching page',
      'No equipment family covers these. Check whether a page is missing.',
      list(found.unmatched),
    ),
  ];
  for (const [file, title] of [
    ['Pages.csv', 'Pages'],
    ['Countries.csv', 'Countries'],
  ]) {
    const rows = read(file);
    if (!rows) continue;
    const before = new Map((earlier?.(file) ?? []).map((row) => [row.name, row]));
    parts.push(
      `## ${title}\n\n${table(
        [title, 'Clicks', 'Impressions', ...(earlier ? ['Impressions before'] : [])],
        rows
          .slice(0, 25)
          .map((r) => [
            r.name,
            r.clicks,
            r.impressions,
            ...(earlier ? [before.get(r.name)?.impressions ?? 0] : []),
          ]),
      )}`,
    );
  }
  return parts.join('\n\n');
}

/** Load every file of an export folder up front. */
export async function openExport(folder) {
  const files = {};
  for (const name of ['Queries.csv', 'Pages.csv', 'Countries.csv'])
    files[name] = await readFile(`${folder}/${name}`, 'utf8').then(readCsv, () => undefined);
  return (name) => files[name];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [folder, earlier] = process.argv.slice(2);
  if (!folder) throw new Error('Name the folder that holds the Search Console export.');
  console.log(report(await openExport(folder), earlier && (await openExport(earlier))));
}
