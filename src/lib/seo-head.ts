import type { Content } from './types';
import { resolveSeoPage } from './seo';

export function seoHeadState(
  content: Content,
  pathname: string,
  alternate: string | undefined,
  flags: { releaseReady: boolean; preview: boolean; noindex: boolean },
) {
  const page = resolveSeoPage(content, pathname);
  const indexing = flags.releaseReady && !flags.preview && !flags.noindex && !page.issues.length;
  const alternatePage = alternate ? resolveSeoPage(content, alternate) : undefined;
  const approvedAlternate =
    indexing &&
    alternatePage &&
    alternatePage.locale !== page.locale &&
    !alternatePage.issues.length
      ? alternate
      : undefined;
  return {
    page,
    indexing,
    approvedAlternate,
    englishDefault: indexing
      ? page.locale === 'en'
        ? pathname
        : alternatePage?.locale === 'en'
          ? approvedAlternate
          : undefined
      : undefined,
  };
}
