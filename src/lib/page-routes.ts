import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { frenchProductPages } from '../data/french-products';
import { spanishGuideFigures } from '../data/spanish-guides';
import { spanishPages } from '../data/spanish-pages';
import { translatedLocale, url } from './i18n';
import { withBase } from './paths';
import {
  defaultSiteLocale,
  siteLocales,
  type SiteLocale,
  type TranslatedLocale,
} from './site-locales';
import type { Content } from './types';

type RecordSection = 'categories' | 'machines' | 'guides';
const pages: Record<
  TranslatedLocale,
  Record<RecordSection, Partial<Record<string, { slug: string }>>>
> = {
  fr: { categories: frenchFamilies, machines: frenchProductPages, guides: frenchGuides },
  es: spanishPages,
};
/** Address of a family, product or guide in another language, or undefined when it has no page there. */
export const translatedSlug = (
  locale: TranslatedLocale,
  section: RecordSection,
  id: string,
): string | undefined => pages[locale][section][id]?.slug;

/** Every English page address with its counterpart in another language. */
export function translatedRoutes(content: Content, locale: TranslatedLocale): Map<string, string> {
  const routes = new Map([
    [url('en'), url(locale)],
    ...(['machines', 'guides', 'about', 'contact', 'privacy'] as const).map(
      (section): [string, string] => [url('en', section), url(locale, section)],
    ),
  ]);
  const add = (section: RecordSection, records: { id: string; slug: { en: string } }[]) => {
    for (const { id, slug } of records) {
      const translated = translatedSlug(locale, section, id);
      if (translated) routes.set(url('en', section, slug.en), url(locale, section, translated));
    }
  };
  add(
    'categories',
    content.categories.filter((category) => (category.published ?? ['en']).includes('en')),
  );
  add(
    'machines',
    content.machines.filter((machine) => machine.published.includes('en')),
  );
  add(
    'guides',
    content.articles.filter((article) => article.published.includes('en')),
  );
  return routes;
}

/** Records with a page in another language, ready for getStaticPaths. */
export const translatedPages = <T extends { id: string }>(
  locale: TranslatedLocale,
  section: RecordSection,
  records: T[],
) =>
  records.flatMap((record) => {
    const slug = translatedSlug(locale, section, record.id);
    return slug ? [{ slug, record }] : [];
  });

/** The English address of a page in any language. */
export function englishAddress(content: Content, pathname: string): string | undefined {
  const locale = translatedLocale(pathname);
  if (!locale) return pathname;
  return [...translatedRoutes(content, locale)].find(([, address]) => address === pathname)?.[0];
}

/** The same page in the other languages, where it exists. */
export function languageAlternates(
  content: Content,
  pathname: string,
): Partial<Record<SiteLocale, string>> {
  const current = translatedLocale(pathname) ?? defaultSiteLocale;
  const english = englishAddress(content, pathname);
  if (!english) return {};
  return Object.fromEntries(
    siteLocales
      .filter((locale) => locale !== current)
      .map((locale) => [
        locale,
        locale === 'en' ? english : translatedRoutes(content, locale).get(english),
      ])
      .filter(([, address]) => address),
  );
}

const figures: Record<TranslatedLocale, Record<string, string>> = {
  fr: Object.assign({}, ...Object.values(frenchGuides).map((guide) => guide!.figures)),
  es: spanishGuideFigures,
};

/** Points an English page or guide figure, relative or absolute, at its translated version. */
export function translatedLink(content: Content, locale: TranslatedLocale) {
  const routes = translatedRoutes(content, locale);
  return (href: string) => {
    const [, origin, path, rest] = href.match(/^(https?:\/\/[^/]+)?([^?#]*)(.*)$/s)!;
    const figure = figures[locale][path];
    if (figure)
      return `${origin && !origin.endsWith('sanity.io') ? origin : ''}${withBase(figure)}`;
    const translated = routes.get(path);
    return translated ? `${origin ?? ''}${translated}${rest}` : href;
  };
}
