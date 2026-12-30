import { frenchFamilies, frenchProducts } from '../data/french-catalogue';
import { url } from './i18n';
import { spanishText } from './spanish-text';
import { spanishPages } from '../data/spanish-pages';
import type { Category, EnquiryLocale, Locale, Machine } from './types';

/** Catalogue records hold only English and archived Turkish text, so translated pages read English. */
export const recordLocale = (locale: EnquiryLocale): Locale => (locale === 'tr' ? 'tr' : 'en');

export const familyName = (category: Category, locale: EnquiryLocale) =>
  (locale === 'fr' && frenchFamilies[category.id]?.name) ||
  (locale === 'es' && spanishText(category.name.en)) ||
  category.name[recordLocale(locale)];

export const familyUrl = (category: Category, locale: EnquiryLocale) =>
  url(
    locale,
    'categories',
    (locale === 'fr' && frenchFamilies[category.id]?.slug) ||
      (locale === 'es' && spanishPages.categories[category.id]?.slug) ||
      category.slug[recordLocale(locale)],
  );

export const productName = (machine: Machine, locale: EnquiryLocale) =>
  (locale === 'fr' && frenchProducts[machine.id]?.name) ||
  (locale === 'es' && spanishText(machine.name.en)) ||
  machine.name[recordLocale(locale)];
