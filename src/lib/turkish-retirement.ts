import catalogueRedirects from '../data/catalogue-redirects.json';
import { paths, url, type Section } from './i18n';
import type { Content, Locale } from './types';

type PublishedRoute = { id: string; slug: Record<Locale, string>; published?: Locale[] };
const publishedIn = (record: PublishedRoute, locale: Locale) =>
  (record.published ?? ['en', 'tr']).includes(locale);

/** Match old URLs by record identity and send them straight to the current English route. */
export function turkishRetirement(content: Content, baseline: Content) {
  const routes: Record<string, string | null> = {};
  const retire = (from: string, to: string | null) => {
    if (to || !Object.hasOwn(routes, from)) routes[from] = to;
  };
  retire(url('tr'), url('en'));
  for (const section of Object.keys(paths) as Section[]) {
    if (section !== 'categories') retire(url('tr', section), url('en', section));
  }
  const addRecords = (
    section: Section,
    archived: PublishedRoute[],
    current: PublishedRoute[],
    targetSection = section,
  ) => {
    const english = new Map(
      current
        .filter((record) => publishedIn(record, 'en'))
        .map((record) => [record.id, url('en', targetSection, record.slug.en)]),
    );
    for (const record of archived) {
      if (record.slug.tr && publishedIn(record, 'tr'))
        retire(url('tr', section, record.slug.tr), english.get(record.id) ?? null);
    }
    return english;
  };
  const machines = addRecords(
    'machines',
    [...baseline.machines, ...content.machines],
    content.machines,
  );
  const categories = [...baseline.categories, ...content.categories];
  const englishCategories = addRecords('categories', categories, content.categories);
  addRecords('machines', categories, content.categories, 'categories');
  addRecords('guides', [...baseline.articles, ...content.articles], content.articles);
  const silos = englishCategories.get('silos') ?? null;
  for (const slug of ['silo-tank', 'tedsan-silo-tank']) retire(url('tr', 'machines', slug), silos);
  for (const alias of catalogueRedirects.filter((alias) => alias.locale === 'tr')) {
    retire(url('tr', 'machines', alias.slug), machines.get(alias.productId) ?? null);
  }
  return routes;
}
