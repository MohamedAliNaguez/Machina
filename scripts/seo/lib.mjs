import { readdir, readFile } from 'node:fs/promises';

export const site = 'https://technicsan.com';
const entities = { amp: '&', quot: '"', lt: '<', gt: '>', nbsp: ' ', '#39': "'", '#x27': "'" };
export const decode = (text) =>
  text.replace(/&(amp|quot|lt|gt|nbsp|#39|#x27);/g, (_, name) => entities[name]);
export const visibleText = (html) =>
  decode(
    html
      .replace(/<(script|style|template|noscript|svg)\b[\s\S]*?<\/\1>/g, ' ')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();

/** Read the search signals of one page. Links keep their query but not their fragment. */
export function readPage(address, html) {
  const all = (pattern, source = html) => [...source.matchAll(pattern)].map((m) => decode(m[1]));
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '';
  const links = (source) =>
    all(/<a\b[^>]*?\shref="([^"]+)"/g, source)
      .filter((href) => !/^(?:mailto|tel|javascript|#)/.test(href))
      .map((href) => {
        const url = new URL(href, address);
        url.hash = '';
        return url.href;
      });
  const problems = [];
  const schema = all(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).flatMap(
    (json) => {
      try {
        const data = JSON.parse(json);
        return data['@graph'] ?? [data];
      } catch {
        problems.push('structured data is not valid JSON');
        return [];
      }
    },
  );
  return {
    address,
    titles: all(/<title>([^<]*)<\/title>/g),
    descriptions: all(/<meta name="description" content="([^"]*)"/g),
    headings: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => visibleText(m[1])),
    language: html.match(/<html lang="([^"]+)"/)?.[1],
    robots: html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '',
    canonicals: all(/<link rel="canonical" href="([^"]+)"/g),
    alternates: Object.fromEntries(
      [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
        m[1],
        m[2],
      ]),
    ),
    imagesWithoutAlt: [...html.matchAll(/<img\b[^>]*>/g)].filter(
      ([image]) => !/\salt(?:=|\s|>)/.test(image),
    ).length,
    text: visibleText(main),
    words: visibleText(main).split(' ').filter(Boolean).length,
    links: links(html),
    mainLinks: links(main),
    files: [
      ...all(/<(?:img|script)\b[^>]*?\ssrc="([^"]+)"/g),
      ...all(/<link rel="(?:stylesheet|icon|preload)"[^>]*?\shref="([^"]+)"/g),
    ].map((file) => new URL(file, address).href),
    schema,
    problems,
  };
}

const required = {
  Organization: ['name', 'url', 'logo'],
  WebSite: ['name', 'url'],
  BreadcrumbList: ['itemListElement'],
  ItemList: ['itemListElement'],
  Product: ['name', 'description'],
  Article: ['headline', 'datePublished', 'author', 'image'],
};

const listOf = (value) => (value === undefined || value === null ? [] : [value].flat());
/** Whether a whole number is in the text, with or without thousands separators, and not inside another. */
const showsNumber = (text, value) => {
  const grouped = Number(value).toLocaleString('en', { maximumFractionDigits: 0 });
  const pattern = grouped.replaceAll(',', "[\\s.,'’]?");
  return new RegExp(`(?<!\\d)(?<!\\d[.,])${pattern}(?!\\d)(?![\\s.,'’]\\d{3}(?!\\d))`).test(text);
};

/**
 * Prices, reviews and ratings in product data must be complete and visible to the visitor, so that an
 * invented or hidden value never reaches Google. Returns the problems and whether any are present.
 */
export function checkProductClaims(product, text) {
  const problems = [];
  const offers = listOf(product.offers);
  for (const offer of offers) {
    const range = [offer['@type']].flat().includes('AggregateOffer');
    const detail = listOf(offer.priceSpecification)[0];
    const price = range ? offer.lowPrice : (offer.price ?? detail?.price);
    if (!(Number(price) > 0)) problems.push('offer has no price above zero');
    else if (!showsNumber(text, Math.trunc(Number(price))))
      problems.push(`price ${price} is not on the page`);
    if (!(offer.priceCurrency ?? detail?.priceCurrency)) problems.push('offer has no currency');
  }
  const reviews = listOf(product.review);
  for (const review of reviews) {
    const author = listOf(review.author)[0]?.name;
    if (!author || !text.includes(author)) problems.push('review has no author shown on the page');
    if (!listOf(review.reviewRating)[0]?.ratingValue) problems.push('review has no rating');
  }
  const ratings = listOf(product.aggregateRating);
  for (const rating of ratings) {
    const count = rating.reviewCount ?? rating.ratingCount;
    if (
      !(Number(count) > 0) ||
      !showsNumber(text, count) ||
      !text.includes(String(rating.ratingValue))
    )
      problems.push('average rating and its number of reviews are not on the page');
  }
  return { problems, any: offers.length + reviews.length + ratings.length > 0 };
}

/** Problems that can stop a page from being crawled, indexed or understood, in every language. */
export function checkPages(pages, listed) {
  const errors = [];
  const warnings = [];
  const path = (address) => address.replace(site, '');
  const byAddress = new Map(pages.map((page) => [page.address, page]));
  const inlinks = new Map(listed.map((address) => [address, 0]));
  for (const page of pages)
    for (const target of new Set(page.mainLinks))
      if (target !== page.address && inlinks.has(target))
        inlinks.set(target, inlinks.get(target) + 1);
  const seen = new Map();
  let quotationOnly = 0;
  for (const address of listed) {
    const page = byAddress.get(address);
    const error = (text) => errors.push(`${path(address)}: ${text}`);
    const warn = (text) => warnings.push(`${path(address)}: ${text}`);
    if (!page) {
      error('listed in the sitemap but does not load as a page');
      continue;
    }
    page.problems.forEach(error);
    for (const [name, values] of [
      ['title', page.titles],
      ['description', page.descriptions],
      ['main heading', page.headings],
      ['canonical', page.canonicals],
    ])
      if (values.length !== 1 || !values[0].trim()) error(`needs exactly one ${name}`);
    if (page.canonicals[0] !== address) error(`canonical is ${page.canonicals[0]}`);
    if (!/^index,follow$/.test(page.robots))
      error(`search directive is ${page.robots || 'missing'}`);
    if (page.imagesWithoutAlt) error(`${page.imagesWithoutAlt} images have no alt attribute`);
    const language = path(address).slice(1, 3);
    if (page.language !== language) error(`language is ${page.language}`);
    for (const name of ['en', 'fr', 'es', 'x-default'])
      if (!page.alternates[name]) error(`no ${name} language link`);
    if (page.alternates[language] !== address) error('does not list itself as a language version');
    if (page.alternates['x-default'] !== page.alternates.en)
      error('default language is not English');
    for (const [name, target] of Object.entries(page.alternates)) {
      if (name === 'x-default') continue;
      if (!listed.includes(target)) error(`${name} version ${target} is not in the sitemap`);
      else if (byAddress.get(target)?.alternates[language] !== address)
        error(`${name} version does not link back`);
    }
    for (const [name, value] of [
      ['title', page.titles[0]],
      ['description', page.descriptions[0]],
    ]) {
      const key = `${language}|${name}|${value?.toLowerCase()}`;
      if (seen.has(key)) error(`same ${name} as ${seen.get(key)}`);
      seen.set(key, path(address));
    }
    for (const item of page.schema)
      for (const type of [item['@type']].flat())
        for (const field of required[type] ?? [])
          if (item[field] === undefined || item[field]?.length === 0)
            error(`${type} structured data has no ${field}`);
    for (const item of page.schema.filter((entry) => [entry['@type']].flat().includes('Product'))) {
      const claims = checkProductClaims(item, page.text);
      claims.problems.forEach((problem) => error(`Product structured data: ${problem}`));
      if (!claims.any) quotationOnly++;
    }
    // Display lengths, not search engine limits.
    if (page.titles[0]?.length > 65) warn(`title may be cut (${page.titles[0].length} characters)`);
    if (page.descriptions[0]?.length > 165)
      warn(`description may be cut (${page.descriptions[0].length} characters)`);
    if (!inlinks.get(address)) warn('no other page links to it from its main content');
  }
  // The site leaves illustrations out of product data on purpose, so this counts missing photographs.
  const withoutPhoto = listed.filter((address) =>
    byAddress
      .get(address)
      ?.schema.some((item) => [item['@type']].flat().includes('Product') && !item.image?.length),
  ).length;
  if (withoutPhoto) warnings.push(`${withoutPhoto} product pages have no approved photograph`);
  if (quotationOnly)
    warnings.push(
      `${quotationOnly} product pages have no published price or review, so Google cannot show product results for them (expected)`,
    );
  return { errors, warnings, inlinks };
}

/** What changed since the previous run, for pages that existed in both. */
export function compareRuns(before, after) {
  const changes = [];
  for (const address of Object.keys(before))
    if (!after[address]) changes.push(`removed from the sitemap: ${address}`);
  for (const [address, page] of Object.entries(after)) {
    const old = before[address];
    if (!old) {
      changes.push(`added to the sitemap: ${address}`);
      continue;
    }
    for (const field of ['title', 'description', 'heading'])
      if (old[field] !== page[field])
        changes.push(`${address}: ${field} “${old[field]}” became “${page[field]}”`);
    if (page.words < old.words * 0.7)
      changes.push(`${address}: main text fell from ${old.words} to ${page.words} words`);
  }
  return changes;
}

/** Pages of a finished build, addressed as they will be on the live site. */
export async function builtPages() {
  const files = (await readdir('dist', { recursive: true }))
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file.endsWith('/index.html'));
  return Promise.all(
    files.map(async (file) =>
      readPage(
        `${site}/${file.slice(0, -'index.html'.length)}`,
        await readFile(`dist/${file}`, 'utf8'),
      ),
    ),
  );
}
