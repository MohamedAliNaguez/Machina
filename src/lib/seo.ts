import type { Content, EnquiryLocale, SeoFields } from './types';
import { companyHistory } from '../data/history';
import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { paths, url } from './i18n';
import { siteLocales } from './site-locales';
import {
  companySearchIssues,
  brandSearchIssues,
  seoIssues,
  frenchReleaseIssues,
  frenchCatalogueIssues,
  frenchGuideIssues,
  categorySearchIssues,
  productSearchIssues,
  isSupplierProductCandidate,
  isBrandGuideCandidate,
  supplierProductSearchIssues,
  articleSearchIssues,
} from './seo-policy';
export * from './seo-policy';
const text = (value: unknown): value is string => typeof value === 'string' && !!value.trim();
export type SeoPage = {
  locale: EnquiryLocale;
  kind: string;
  seo?: SeoFields;
  issues: string[];
  family?: string;
};
export function resolveSeoPage(content: Content, pathname: string): SeoPage {
  const parts = pathname.split('/').filter(Boolean);
  const start = parts.findIndex((p) => p === 'en' || p === 'tr' || p === 'fr');
  const locale = parts[start] === 'tr' || parts[start] === 'fr' ? parts[start] : 'en';
  const [section, slug] = parts.slice(start + 1);
  const brandOnly = content.settings.searchReleaseMode === 'brand-only';
  const common = brandOnly ? brandSearchIssues(content) : companySearchIssues(content);
  if (locale === 'fr') {
    const category =
      section === 'categories'
        ? content.categories.find((c) => frenchFamilies[c.id]?.slug === slug)
        : undefined;
    if (category) {
      const { title, description } = frenchFamilies[category.id];
      const approval = frenchCatalogueIssues(content.settings);
      // A French family page is only as ready for search as the English page it translates.
      const english = resolveSeoPage(content, url('en', 'categories', category.slug.en));
      return {
        locale,
        kind: 'category',
        family: category.id,
        seo: {
          seoTitle: { fr: title },
          seoDescription: { fr: description },
          seoApproval: { fr: approval.length ? 'pending' : 'approved' },
        },
        issues: [...english.issues, ...frenchReleaseIssues(content.settings), ...approval],
      };
    }
    const guide =
      section === 'guides'
        ? content.articles.find((a) => slug && frenchGuides[a.id]?.slug === slug)
        : undefined;
    if (guide) {
      const { title, description } = frenchGuides[guide.id]!;
      const approval = frenchGuideIssues(content.settings, guide.id);
      const english = resolveSeoPage(content, url('en', 'guides', guide.slug.en));
      return {
        locale,
        kind: 'article',
        family: guide.categoryId,
        seo: {
          seoTitle: { fr: title },
          seoDescription: { fr: description },
          seoApproval: { fr: approval.length ? 'pending' : 'approved' },
        },
        issues: [...english.issues, ...frenchReleaseIssues(content.settings), ...approval],
      };
    }
    const kind = !section ? 'home' : section === 'contact' && !slug ? 'contact' : 'excluded';
    return {
      locale,
      kind,
      seo: kind === 'excluded' ? undefined : content.settings.pageSeo?.[kind],
      issues:
        kind === 'excluded'
          ? ['This route has no French publication']
          : [...common, ...frenchReleaseIssues(content.settings)],
    };
  }
  if (locale === 'tr') return { locale, kind: 'excluded', issues: ['Turkish URLs are retired'] };
  if (!brandOnly && !text(content.settings.about?.[locale]))
    common.push(`Approve the ${locale} company description`);
  if (!brandOnly && !text(content.settings.privacyNotice?.[locale]))
    common.push(`Approve the ${locale} privacy notice`);
  let kind = 'excluded';
  let seo: SeoFields | undefined;
  let issues: string[] = ['This route is not an editorial search landing page'];
  let family: string | undefined;
  let referenceCatalogue = false;
  let supplierProduct = false;
  let brandGuide = false;
  if (
    start >= 0 &&
    (!section || section === paths.about[locale] || section === paths.contact[locale])
  ) {
    kind = !section ? 'home' : section === paths.about[locale] ? 'about' : 'contact';
    seo = content.settings.pageSeo?.[kind as 'home' | 'about' | 'contact'];
    issues = seoIssues(seo, locale);
    if (kind === 'about' && !companyHistory.approved && !content.settings.historyApproved)
      issues.push('Review the visible company history');
  } else if (section === paths.categories[locale] && slug) {
    const category = content.categories.find((c) => c.slug[locale] === slug);
    if (category) {
      kind = 'category';
      seo = category;
      family = category.id;
      referenceCatalogue = brandOnly && category.referenceSearchApproved === true;
      issues = categorySearchIssues(category, locale, referenceCatalogue);
    }
  } else if (section === paths.machines[locale] && slug) {
    const product = content.machines.find((p) => p.slug[locale] === slug);
    if (product) {
      kind = 'product';
      seo = product;
      family = product.categoryId;
      issues = productSearchIssues(product, locale);
      supplierProduct =
        brandOnly && product.kind === 'new' && isSupplierProductCandidate(product.id);
      if (supplierProduct) issues.push(...supplierProductSearchIssues(product));
    }
  } else if (section === paths.guides[locale]) {
    if (slug) {
      const article = content.articles.find((a) => a.slug[locale] === slug);
      if (article) {
        kind = 'article';
        seo = article;
        family = article.categoryId;
        brandGuide = brandOnly && isBrandGuideCandidate(article.id);
        issues = articleSearchIssues(article, locale);
      }
    } else {
      kind = 'guides';
      issues = content.articles.some((a) => !articleSearchIssues(a, locale).length)
        ? []
        : ['Publish at least one approved guide'];
    }
  }
  if (
    brandOnly &&
    !referenceCatalogue &&
    !supplierProduct &&
    !brandGuide &&
    !['home', 'contact'].includes(kind)
  )
    common.push('This page is outside the current brand search release');
  return { locale, kind, seo, family, issues: [...common, ...issues] };
}
export function searchReleasePages(content: Content) {
  return siteLocales.flatMap((locale) =>
    (locale === 'fr'
      ? [
          url(locale),
          url(locale, 'contact'),
          ...content.categories.flatMap((c) =>
            frenchFamilies[c.id] ? [url(locale, 'categories', frenchFamilies[c.id].slug)] : [],
          ),
          ...content.articles.flatMap((a) =>
            frenchGuides[a.id] ? [url(locale, 'guides', frenchGuides[a.id]!.slug)] : [],
          ),
        ]
      : [
          url(locale),
          url(locale, 'about'),
          url(locale, 'contact'),
          url(locale, 'guides'),
          ...content.categories.map((c) => url(locale, 'categories', c.slug[locale])),
          ...content.machines
            .filter((p) => p.published.includes(locale))
            .map((p) => url(locale, 'machines', p.slug[locale])),
          ...content.articles
            .filter((a) => a.published.includes(locale))
            .map((a) => url(locale, 'guides', a.slug[locale])),
        ]
    ).map((path) => ({ path, ...resolveSeoPage(content, path) })),
  );
}
