import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { frenchGuideLinks } from '../data/french-copy';
import { url } from './i18n';
import { recordLocale } from './localized-catalogue';
import { frenchCatalogueIssues, frenchGuideIssues, resolveSeoPage } from './seo';
import type { Article, Content, EnquiryLocale } from './types';

export function frenchPagesAvailable(content: Content, releaseReady: boolean) {
  return !releaseReady || !resolveSeoPage(content, url('fr')).issues.length;
}

/** The French products list and family pages need their own approval before a release includes them. */
export function frenchCatalogueAvailable(content: Content, releaseReady: boolean) {
  return (
    frenchPagesAvailable(content, releaseReady) &&
    (!releaseReady || !frenchCatalogueIssues(content.settings).length)
  );
}

/** Each French guide needs its own approval, and the French family pages that it links to. */
export function frenchGuideAvailable(content: Content, id: string, releaseReady: boolean) {
  return (
    !!frenchGuides[id] &&
    content.articles.some((article) => article.id === id && article.published.includes('en')) &&
    frenchCatalogueAvailable(content, releaseReady) &&
    (!releaseReady || !frenchGuideIssues(content.settings, id).length)
  );
}

/** Where a guide link leads. French links to a guide that is in English only say so. */
export function localizedGuideLink(
  content: Content,
  guide: Article,
  locale: EnquiryLocale,
  releaseReady: boolean,
) {
  const french = locale === 'fr' && frenchGuideAvailable(content, guide.id, releaseReady);
  return {
    href: url(
      locale,
      'guides',
      french ? frenchGuides[guide.id]!.slug : guide.slug[recordLocale(locale)],
    ),
    hreflang: locale === 'fr' && !french ? 'en' : undefined,
    french: `${frenchGuideLinks[guide.id] ?? guide.title.en}${french ? '' : ' (en anglais)'}`,
  };
}

export function frenchEnglishEquivalent(
  content: Content,
  pathname: string,
  locale: EnquiryLocale,
  releaseReady: boolean,
) {
  if (locale === 'tr' || !frenchPagesAvailable(content, releaseReady)) return undefined;
  const other = locale === 'en' ? 'fr' : 'en';
  if (pathname === url(locale)) return url(other);
  if (pathname === url(locale, 'contact')) return url(other, 'contact');
  if (!frenchCatalogueAvailable(content, releaseReady)) return undefined;
  if (pathname === url(locale, 'machines')) return url(other, 'machines');
  for (const category of content.categories) {
    const french = frenchFamilies[category.id];
    if (!french) continue;
    const pages = {
      en: url('en', 'categories', category.slug.en),
      fr: url('fr', 'categories', french.slug),
    };
    if (pathname === pages[locale]) return pages[other];
  }
  for (const article of content.articles) {
    if (!frenchGuideAvailable(content, article.id, releaseReady)) continue;
    const pages = {
      en: url('en', 'guides', article.slug.en),
      fr: url('fr', 'guides', frenchGuides[article.id]!.slug),
    };
    if (pathname === pages[locale]) return pages[other];
  }
  return undefined;
}
