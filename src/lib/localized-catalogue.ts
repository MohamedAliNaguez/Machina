import { frenchFamilies, frenchProducts } from '../data/french-catalogue';
import { url } from './i18n';
import type { Category, EnquiryLocale, Locale, Machine } from './types';

/** Catalogue records hold no French text, so French pages read everything else from English. */
export const recordLocale = (locale: EnquiryLocale): Locale => (locale === 'fr' ? 'en' : locale);

export const familyName = (category: Category, locale: EnquiryLocale) =>
  (locale === 'fr' && frenchFamilies[category.id]?.name) || category.name[recordLocale(locale)];

export const familyUrl = (category: Category, locale: EnquiryLocale) =>
  url(
    locale,
    'categories',
    (locale === 'fr' && frenchFamilies[category.id]?.slug) || category.slug[recordLocale(locale)],
  );

export const productName = (machine: Machine, locale: EnquiryLocale) =>
  (locale === 'fr' && frenchProducts[machine.id]?.name) || machine.name[recordLocale(locale)];
