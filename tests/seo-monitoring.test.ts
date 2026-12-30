import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-expect-error The monitoring scripts are plain JavaScript.
import {
  checkPages,
  checkProductClaims,
  compareRuns,
  readPage,
  site,
} from '../scripts/seo/lib.mjs';
// @ts-expect-error The monitoring scripts are plain JavaScript.
import { pagesReport, reviewPages } from '../scripts/seo/google-pages.mjs';
// @ts-expect-error The monitoring scripts are plain JavaScript.
import { familyOf, opportunities, readCsv, report } from '../scripts/seo/search-console.mjs';

const address = { en: `${site}/en/silos/`, fr: `${site}/fr/silos/`, es: `${site}/es/silos/` };
const html = (language: 'en' | 'fr' | 'es', change = (text: string) => text) =>
  change(`<!doctype html><html lang="${language}"><head><title>Silos ${language}</title>
<meta name="description" content="Bolted &amp; welded ${language}"><meta name="robots" content="index,follow">
<link rel="canonical" href="${address[language]}">
<link rel="alternate" hreflang="en" href="${address.en}"><link rel="alternate" hreflang="fr" href="${address.fr}">
<link rel="alternate" hreflang="es" href="${address.es}">
<link rel="alternate" hreflang="x-default" href="${address.en}">
<script type="application/ld+json">{"@graph":[{"@type":"Organization","name":"T","url":"u","logo":"l"}]}</script>
</head><body><main><h1>Silos <span>${language}</span></h1><p>Cement storage</p>
<a href="${language === 'en' ? '/fr/silos/' : '/en/silos/#top'}">Other</a><a href="/es/silos/">Silos</a><a href="mailto:a@b.c">Mail</a>
<img src="/a.webp" alt=""></main></body></html>`);
const check = (en: string, fr = html('fr')) =>
  checkPages(
    [readPage(address.en, en), readPage(address.fr, fr), readPage(address.es, html('es'))],
    Object.values(address),
  );

test('a healthy set of language pages has no findings', () => {
  const page = readPage(address.en, html('en'));
  assert.deepEqual(page.descriptions, ['Bolted & welded en']);
  assert.deepEqual(page.headings, ['Silos en']);
  assert.deepEqual(page.links, [address.fr, address.es]);
  assert.deepEqual(page.files, [`${site}/a.webp`]);
  const { errors, warnings } = check(html('en'));
  assert.deepEqual([errors, warnings], [[], []]);
});

test('each search regression is reported', () => {
  for (const [expected, change] of [
    [/exactly one title/, (t: string) => t.replace(/<title>.*<\/title>/, '')],
    [/exactly one main heading/, (t: string) => t.replace('<p>', '<h1>Second</h1><p>')],
    [
      /canonical is/,
      (t: string) =>
        t.replace(
          'rel="canonical" href="https://technicsan.com/en/silos/"',
          'rel="canonical" href="https://technicsan.com/en/"',
        ),
    ],
    [/search directive is noindex/, (t: string) => t.replace('index,follow', 'noindex,follow')],
    [
      /no fr language link/,
      (t: string) => t.replace(/<link rel="alternate" hreflang="fr"[^>]+>/, ''),
    ],
    [/not valid JSON/, (t: string) => t.replace('{"@graph"', '{@graph')],
    [/Organization structured data has no logo/, (t: string) => t.replace(',"logo":"l"', '')],
    [/no alt attribute/, (t: string) => t.replace(' alt=""', '')],
  ] as const)
    assert.match(check(html('en', change)).errors.join('\n'), expected);
});

test('products without a photograph are counted, not failed', () => {
  const product = (t: string) =>
    t.replace('"Organization"', '["Product","Vehicle"],"description":"d","image":[]');
  const { errors, warnings } = check(html('en', product));
  assert.deepEqual(errors, []);
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /1 product pages have no approved photograph/);
  assert.match(warnings[1], /1 product pages have no published price or review.*expected/);
});

test('language versions must link to each other and missing pages are errors', () => {
  const lost = html('fr', (t) =>
    t.replace(`hreflang="en" href="${address.en}"`, `hreflang="en" href="${site}/en/"`),
  );
  assert.match(
    check(html('en'), lost).errors.join('\n'),
    /\/en\/silos\/: fr version does not link back/,
  );
  const { errors } = checkPages([readPage(address.en, html('en'))], [address.en, address.fr]);
  assert.match(errors.join('\n'), /\/fr\/silos\/: listed in the sitemap but does not load/);
});

test('runs are compared page by page', () => {
  const page = { title: 'A', description: 'B', heading: 'C', words: 300 };
  assert.deepEqual(compareRuns({ a: page }, { a: page }), []);
  assert.deepEqual(
    compareRuns({ a: page, b: page }, { a: { ...page, title: 'Z', words: 100 }, c: page }),
    [
      'removed from the sitemap: b',
      'a: title “A” became “Z”',
      'a: main text fell from 300 to 100 words',
      'added to the sitemap: c',
    ],
  );
});

const queries = `\uFEFFTop queries,Clicks,Impressions,CTR,Position
cement silos,0,40,0%,8.2
"lpg tank, 10 m3",1,12,8.3%,24
technicsan,3,5,60%,1
"site:example.com ""bulk cement""",0,9,0%,2
bulker compressor,0,3,0%,80
forklift,0,1,0%,50
`;

test('Search Console exports are read with quotes and commas', () => {
  const rows = readCsv(queries);
  assert.equal(rows.length, 6);
  assert.deepEqual(rows[1], { name: 'lpg tank, 10 m3', clicks: 1, impressions: 12, position: 24 });
  assert.equal(rows[3].name, 'site:example.com "bulk cement"');
});

test('buyer searches exclude the brand and search operators', () => {
  const names = (rows: { name: string }[]) => rows.map(({ name }) => name);
  const found = opportunities(readCsv(queries));
  assert.deepEqual(names(found.branded), ['technicsan']);
  assert.equal(found.ignored.length, 1);
  assert.deepEqual(names(found.noClicks), ['cement silos']);
  assert.deepEqual(names(found.nearly), ['cement silos', 'lpg tank, 10 m3']);
  assert.deepEqual(names(found.far), ['bulker compressor', 'forklift']);
  assert.deepEqual(names(found.unmatched), ['forklift']);
});

test('searches map to the family that should answer them', () => {
  assert.equal(familyOf('cement bulker compressor'), 'compressors');
  assert.equal(familyOf('what is cement bulker'), 'cement-bulker');
  assert.equal(familyOf('citerne à ciment'), 'cement-bulker');
  assert.equal(familyOf('cement silo capacity'), 'silos');
  assert.match(
    report((name: string) => (name === 'Queries.csv' ? readCsv(queries) : undefined)),
    /4 buyer searches/,
  );
});

test('product data may only carry complete prices, reviews and ratings that visitors can see', () => {
  const problems = (product: object, text = '') => checkProductClaims(product, text).problems;
  assert.deepEqual(checkProductClaims({}, ''), { problems: [], any: false });
  const offer = { '@type': 'Offer', price: '45000', priceCurrency: 'EUR' };
  assert.deepEqual(problems({ offers: offer }, 'From €45,000 ex works'), []);
  assert.deepEqual(problems({ offers: offer }, 'À partir de 45 000 €'), []);
  assert.deepEqual(problems({ offers: offer }, 'Price on request'), [
    'price 45000 is not on the page',
  ]);
  // Part of another number is not a visible price.
  for (const text of ['Axle spacing 1 300 mm', 'Volume 31 m³', 'Weight 1,300 kg'])
    assert.deepEqual(problems({ offers: { ...offer, price: 1 } }, text), [
      'price 1 is not on the page',
    ]);
  assert.deepEqual(problems({ offers: { ...offer, price: 0 } }, '0'), [
    'offer has no price above zero',
  ]);
  assert.deepEqual(problems({ offers: { '@type': 'Offer', availability: 'InStock' } }), [
    'offer has no price above zero',
    'offer has no currency',
  ]);
  const range = { '@type': 'AggregateOffer', lowPrice: 45000, priceCurrency: 'EUR' };
  assert.deepEqual(problems({ offers: range }, 'From 45.000 EUR'), []);
  assert.match(
    problems({ aggregateRating: { ratingValue: 4.9, reviewCount: 120 } }, 'Our bulkers').join(),
    /average rating/,
  );
  assert.match(
    problems({ review: { author: { name: 'A. Buyer' }, reviewRating: { ratingValue: 5 } } }).join(),
    /no author shown/,
  );
  // The guard runs as part of the page check.
  const invented = html('en', (t) =>
    t.replace(
      '"Organization"',
      '"Product","description":"d","image":["i"],"offers":{"price":1,"priceCurrency":"EUR"}',
    ),
  );
  assert.match(check(invented).errors.join('\n'), /Product structured data: price 1 is not on/);
});

const quoteIssue = {
  type: 'Product snippets',
  severity: 'ERROR',
  message: 'Either "offers", "review", or "aggregateRating" should be specified',
};
const inspected = (name: string, change = {}) => ({
  url: `${site}/en/${name}/`,
  indexed: true,
  coverage: 'Submitted and indexed',
  types: ['Breadcrumbs', 'Product snippets'],
  issues: [quoteIssue],
  ...change,
});

test('the missing price is expected, while other structured data errors are problems', () => {
  const broken = { type: 'Breadcrumbs', severity: 'ERROR', message: 'Missing field "item"' };
  const before = {
    date: '2026-12-21',
    pages: [inspected('a'), inspected('b', { indexed: false })],
  };
  const healthy = { date: '2026-12-28', pages: [inspected('a'), inspected('b')] };
  const found = reviewPages(healthy, before);
  assert.deepEqual(found.problems, []);
  assert.equal(found.quotation, 2);
  assert.equal(found.gained.length, 1);
  assert.deepEqual(found.types.Breadcrumbs, { pages: 2, errors: 0, warnings: 0 });
  assert.equal(found.types['Product snippets'].errors, 2);

  const faulty = {
    date: '2026-12-28',
    pages: [
      inspected('a', { issues: [quoteIssue, broken] }),
      inspected('b', { url: before.pages[0].url, indexed: false, coverage: 'Not found (404)' }),
      { url: `${site}/en/c/`, failed: 'timeout' },
    ],
  };
  const { problems, failed } = reviewPages(faulty, before);
  assert.deepEqual(problems, [
    '/en/a/: Breadcrumbs: Missing field "item" (new)',
    '/en/a/: no longer on Google (Not found (404))',
  ]);
  assert.equal(failed.length, 1);
  assert.match(pagesReport(faulty, before), /\*\*1 of 2 pages are on Google\*\*, 1 on 2026-12-21/);
  assert.match(pagesReport(faulty, before), /1 could not be inspected/);
});
