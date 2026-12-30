import type { Content, EnquiryLocale, SeoFields } from './types';
import { ownerApproval } from '../data/owner-approval';
import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { frenchPageSearch, frenchProductPages } from '../data/french-products';
import { spanishPages, spanishPageSearch } from '../data/spanish-pages';
import { paths, translatedLocale, url } from './i18n';
import { englishAddress, translatedRoutes } from './page-routes';
import {
  companySearchIssues,
  brandSearchIssues,
  categorySearchIssues,
  productSearchIssues,
  articleSearchIssues,
} from './seo-policy';
import { translatedLocales, translatedNames, type TranslatedLocale } from './site-locales';
export * from './seo-policy';
export type SeoPage = {
  locale: EnquiryLocale;
  kind: string;
  /** Record behind a product, family or guide page. */
  id?: string;
  seo?: SeoFields;
  issues: string[];
  family?: string;
};

const searchCopy = {
  fr: {
    product: frenchProductPages,
    category: frenchFamilies,
    article: frenchGuides,
    other: frenchPageSearch,
  },
  es: {
    product: spanishPages.machines,
    category: spanishPages.categories,
    article: spanishPages.guides,
    other: spanishPageSearch,
  },
};
/** Search text of a translated page. Home and Contact text approved in Sanity comes first. */
function translatedSearch(
  content: Content,
  { kind, id = '' }: SeoPage,
  locale: TranslatedLocale,
): SeoFields | undefined {
  const edited =
    kind === 'home' || kind === 'contact' ? content.settings.pageSeo?.[kind] : undefined;
  if (
    edited?.seoApproval?.[locale] === 'approved' &&
    edited.seoTitle?.[locale]?.trim() &&
    edited.seoDescription?.[locale]?.trim()
  )
    return edited;
  const pages = searchCopy[locale];
  const copy: { title: string; description: string } | undefined =
    kind === 'product' || kind === 'category' || kind === 'article'
      ? pages[kind][id]
      : pages.other[kind];
  return (
    copy && {
      seoTitle: { [locale]: copy.title },
      seoDescription: { [locale]: copy.description },
      seoApproval: { [locale]: 'approved' },
    }
  );
}

/**
 * What a page is and what still keeps it out of search. The owner approved every page on
 * 27 December 2026, so only missing content or an entry in ownerApproval.closedPages closes one.
 */
export function resolveSeoPage(content: Content, pathname: string): SeoPage {
  const parts = pathname.split('/').filter(Boolean);
  const start = parts.findIndex((p) => ['en', 'tr', ...translatedLocales].includes(p));
  const [section, slug] = parts.slice(start + 1);
  const translated = translatedLocale(pathname);
  if (translated) {
    const language = translatedNames[translated];
    const english = englishAddress(content, pathname);
    if (!english)
      return {
        locale: translated,
        kind: 'excluded',
        issues: [`This route has no ${language} publication`],
      };
    // A translated page is only as ready for search as the English page it comes from.
    const page = resolveSeoPage(content, english);
    const seo = translatedSearch(content, page, translated);
    return {
      ...page,
      locale: translated,
      seo,
      issues: [
        ...page.issues,
        ...(seo ? [] : [`Add the ${language} search title and description`]),
      ],
    };
  }
  if (parts[start] === 'tr')
    return { locale: 'tr', kind: 'excluded', issues: ['Turkish URLs are retired'] };
  const locale = 'en';
  const common =
    content.settings.searchReleaseMode === 'brand-only'
      ? brandSearchIssues(content)
      : companySearchIssues(content);
  if (ownerApproval.closedPages.some((path) => pathname.endsWith(path)))
    common.push('The owner keeps this page out of search');
  const page = (kind: string, issues: string[], rest: Partial<SeoPage> = {}): SeoPage => ({
    locale,
    kind,
    ...rest,
    issues: [...common, ...issues],
  });
  const settings = content.settings;
  if (start >= 0 && !section) return page('home', [], { seo: settings.pageSeo?.home });
  if (!slug) {
    if (section === paths.about.en) return page('about', [], { seo: settings.pageSeo?.about });
    if (section === paths.contact.en)
      return page('contact', [], { seo: settings.pageSeo?.contact });
    if (section === paths.machines.en) return page('machines', []);
    if (section === paths.privacy.en) return page('privacy', []);
    if (section === paths.guides.en)
      return page(
        'guides',
        content.articles.some((a) => !articleSearchIssues(a, locale).length)
          ? []
          : ['Publish at least one guide'],
      );
  }
  const category =
    section === paths.categories.en && content.categories.find((c) => c.slug.en === slug);
  if (category)
    return page('category', categorySearchIssues(category, locale), {
      id: category.id,
      seo: category,
      family: category.id,
    });
  const product = section === paths.machines.en && content.machines.find((p) => p.slug.en === slug);
  if (product)
    return page('product', productSearchIssues(product, locale), {
      id: product.id,
      seo: product,
      family: product.categoryId,
    });
  const article = section === paths.guides.en && content.articles.find((a) => a.slug.en === slug);
  if (article)
    return page('article', articleSearchIssues(article, locale), {
      id: article.id,
      seo: article,
      family: article.categoryId,
    });
  return page('excluded', ['This route is not an editorial search landing page']);
}

export function searchReleasePages(content: Content) {
  const english = [
    ...([undefined, 'machines', 'guides', 'about', 'contact', 'privacy'] as const).map((section) =>
      url('en', section),
    ),
    ...content.categories.map((c) => url('en', 'categories', c.slug.en)),
    ...content.machines
      .filter((p) => p.published.includes('en'))
      .map((p) => url('en', 'machines', p.slug.en)),
    ...content.articles
      .filter((a) => a.published.includes('en'))
      .map((a) => url('en', 'guides', a.slug.en)),
  ];
  const translated = translatedLocales.flatMap((locale) => {
    const routes = translatedRoutes(content, locale);
    return english.flatMap((path) => routes.get(path) ?? []);
  });
  return [...english, ...translated].map((path) => ({ path, ...resolveSeoPage(content, path) }));
}
