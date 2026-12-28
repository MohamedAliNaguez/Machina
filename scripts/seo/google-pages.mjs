/**
 * What Google reports about each page: whether it is on Google and whether its structured data is
 * valid. Reads the Inspection.json saved beside a Search Console export.
 */
const missingPrice = /"offers".*"review".*"aggregateRating"/;
/**
 * TECHNICSAN sells by quotation, so its product data has no price, review or rating and Google cannot
 * show product results for it. That is expected. Only real, visible prices or reviews may change it.
 */
export const expected = (issue) =>
  issue.type === 'Product snippets' && missingPrice.test(issue.message);

const path = (address) => new URL(address).pathname;
const list = (items) => (items.length ? items.map((item) => `- ${item}`).join('\n') : 'None.');

/** Compare one inspection of all pages with the previous one. Each is { date, pages }. */
export function reviewPages(now, before) {
  const checked = now.pages.filter((page) => !page.failed);
  const old = new Map((before?.pages ?? []).map((page) => [page.url, page]));
  const issuesOf = (page) => page?.issues ?? [];
  const same = (a, b) => a.type === b.type && a.message === b.message;
  const problems = [];
  const types = {};
  let quotation = 0;
  for (const page of checked) {
    for (const type of page.types ?? []) {
      const total = (types[type] ??= { pages: 0, errors: 0, warnings: 0 });
      const own = issuesOf(page).filter((issue) => issue.type === type);
      total.pages++;
      if (own.some(({ severity }) => severity === 'ERROR')) total.errors++;
      else if (own.length) total.warnings++;
    }
    if (issuesOf(page).some(expected)) quotation++;
    for (const issue of issuesOf(page))
      if (issue.severity === 'ERROR' && !expected(issue)) {
        const known = issuesOf(old.get(page.url)).some((earlier) => same(earlier, issue));
        problems.push(`${path(page.url)}: ${issue.type}: ${issue.message}${known ? '' : ' (new)'}`);
      }
    if (old.get(page.url)?.indexed && !page.indexed)
      problems.push(`${path(page.url)}: no longer on Google (${page.coverage})`);
  }
  return {
    checked,
    failed: now.pages.filter((page) => page.failed),
    indexed: checked.filter((page) => page.indexed),
    waiting: checked.filter((page) => !page.indexed),
    gained: checked.filter(
      (page) => page.indexed && old.has(page.url) && !old.get(page.url).indexed,
    ),
    problems,
    quotation,
    types,
  };
}

/** Markdown for the weekly report. */
export function pagesReport(now, before) {
  const found = reviewPages(now, before);
  const earlier = before && reviewPages(before);
  const change = earlier ? `, ${earlier.indexed.length} on ${before.date}` : '';
  const rows = Object.entries(found.types)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([type, { pages, errors, warnings }]) => `| ${type} | ${pages} | ${errors} | ${warnings} |`,
    );
  return [
    `## Google's view of the pages\n\nInspected ${now.date}. **${found.indexed.length} of ${found.checked.length} pages are on Google**${change}.${
      found.failed.length
        ? ` ${found.failed.length} could not be inspected and are not counted.`
        : ''
    }`,
    `### Problems to fix\n\n${list(found.problems)}`,
    `### Structured data\n\nGoogle reports this only for pages it has crawled.\n\n| Type | Pages | With errors | With warnings only |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n\n${found.quotation} product pages have no price, review or rating. This is expected for a business that sells by quotation: the pages stay on Google but cannot show product results. Never add an invented value.`,
    `### Not on Google yet\n\n${list(found.waiting.map((page) => `${path(page.url)}: ${page.coverage}`))}`,
    ...(found.gained.length
      ? [`### New on Google\n\n${list(found.gained.map((page) => path(page.url)))}`]
      : []),
  ].join('\n\n');
}
