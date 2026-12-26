import { url } from './i18n';
import { resolveSeoPage } from './seo';
import type { Content, EnquiryLocale } from './types';

export function frenchPagesAvailable(content: Content, releaseReady: boolean) {
  return !releaseReady || !resolveSeoPage(content, url('fr')).issues.length;
}

export function frenchEnglishEquivalent(
  content: Content,
  pathname: string,
  locale: EnquiryLocale,
  releaseReady: boolean,
) {
  if (locale === 'tr' || !frenchPagesAvailable(content, releaseReady)) return undefined;
  const section =
    pathname === url(locale) ? undefined : pathname === url(locale, 'contact') ? 'contact' : null;
  return section === null ? undefined : url(locale === 'en' ? 'fr' : 'en', section);
}
