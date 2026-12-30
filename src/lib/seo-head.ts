import { resolveSeoPage } from './seo';
import type { SiteLocale } from './site-locales';
import type { Content } from './types';

export function seoHeadState(
  content: Content,
  pathname: string,
  alternates: Partial<Record<SiteLocale, string>>,
  flags: { releaseReady: boolean; preview: boolean; noindex: boolean },
) {
  const page = resolveSeoPage(content, pathname);
  const indexing = flags.releaseReady && !flags.preview && !flags.noindex && !page.issues.length;
  /** The versions in other languages that search engines may show. */
  const approvedAlternates = Object.entries(alternates).flatMap(([locale, path]) => {
    if (!indexing || !path || locale === page.locale) return [];
    return resolveSeoPage(content, path).issues.length
      ? []
      : [{ locale: locale as SiteLocale, path }];
  });
  return {
    page,
    indexing,
    approvedAlternates,
    englishDefault:
      indexing && page.locale === 'en'
        ? pathname
        : approvedAlternates.find(({ locale }) => locale === 'en')?.path,
  };
}
