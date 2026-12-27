import { frenchFamilies } from '../data/french-catalogue';
import { url } from './i18n';
import { frenchCatalogueIssues, resolveSeoPage } from './seo';
import type { Content, EnquiryLocale } from './types';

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
  return undefined;
}
