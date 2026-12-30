import type { EnquiryLocale, Locale } from './types';
import { withBase } from './paths';
import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { frenchProductPages } from '../data/french-products';
import { spanishPages } from '../data/spanish-pages';
import { l } from './localize';
import { translatedLocales, type TranslatedLocale } from './site-locales';
export { l };
export const paths = {
  machines: { tr: 'urunler', en: 'products' },
  categories: { tr: 'kategoriler', en: 'categories' },
  brands: { tr: 'markalar', en: 'brands' },
  guides: { tr: 'rehberler', en: 'guides' },
  about: { tr: 'hakkimizda', en: 'about' },
  contact: { tr: 'iletisim', en: 'contact' },
  privacy: { tr: 'gizlilik', en: 'privacy' },
} as const;
export type Section = keyof typeof paths;
// Brands has nothing to show yet, so it has no translated address.
const translatedPaths: Record<TranslatedLocale, Partial<Record<Section, string>>> = {
  fr: {
    machines: 'produits',
    categories: 'categories',
    guides: 'guides',
    about: 'a-propos',
    contact: 'contact',
    privacy: 'confidentialite',
  },
  es: {
    machines: 'productos',
    categories: 'categorias',
    guides: 'guias',
    about: 'nosotros',
    contact: 'contacto',
    privacy: 'privacidad',
  },
};
const slugs = (pages: Partial<Record<string, { slug: string }>>) =>
  Object.values(pages).map((page) => page!.slug);
const translatedSlugs: Record<TranslatedLocale, Partial<Record<Section, () => string[]>>> = {
  fr: {
    machines: () => slugs(frenchProductPages),
    categories: () => slugs(frenchFamilies),
    guides: () => slugs(frenchGuides),
  },
  es: {
    machines: () => slugs(spanishPages.machines),
    categories: () => slugs(spanishPages.categories),
    guides: () => slugs(spanishPages.guides),
  },
};
/** The language of a translated page, or undefined on English pages. */
export const translatedLocale = (pathname: string): TranslatedLocale | undefined =>
  translatedLocales.find((locale) => pathname.startsWith(withBase(`/${locale}/`)));
export function url(locale: EnquiryLocale, section?: Section, slug?: string) {
  if (locale === 'fr' || locale === 'es') {
    if (!section) return withBase(`/${locale}/`);
    const path = translatedPaths[locale][section];
    if (slug ? translatedSlugs[locale][section]?.().includes(slug) : path)
      return withBase(`/${locale}/${path}/${slug ? `${slug}/` : ''}`);
    // The layout translates the remaining English addresses where a page exists.
    return url('en', section, slug);
  }
  return withBase(
    `/${locale}/${section ? `${paths[section][locale]}/` : ''}${slug ? `${slug}/` : ''}`,
  );
}
export const formatNumber = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-GB').format(value);
export const labels = (locale: EnquiryLocale) => ({
  machines: l(locale, 'Ürünler', 'Products', 'Produits', 'Productos'),
  brands: l(locale, 'Markalar', 'Brands'),
  guides: l(locale, 'Rehberler', 'Guides', 'Guides', 'Guías'),
  about: l(locale, 'Hakkımızda', 'About', 'À propos', 'Nosotros'),
  contact: l(locale, 'İletişim', 'Contact', 'Contact', 'Contacto'),
  quote: l(
    locale,
    'Teklif isteyin',
    'Request a quote',
    'Demander un devis',
    'Solicitar cotización',
  ),
  explore: l(locale, 'Ürünleri keşfedin', 'Explore products'),
  new: l(locale, 'Ürün', 'Product'),
  used: l(locale, 'İkinci el ürün', 'Used product'),
  available: l(locale, 'Satışa açık', 'Available', 'Disponible'),
  reserved: l(locale, 'Rezerve', 'Reserved', 'Réservé'),
  sold: l(locale, 'Satıldı', 'Sold', 'Vendu'),
  sample: l(locale, 'İçerik önizlemesi', 'Content preview', 'Aperçu du contenu'),
  details: l(locale, 'Ürünü inceleyin', 'View product'),
  all: l(locale, 'Tüm ürünler', 'All products'),
  home: l(locale, 'Ana sayfa', 'Home', 'Accueil', 'Inicio'),
});
