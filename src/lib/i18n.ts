import type { EnquiryLocale, Locale } from './types';
import { withBase } from './paths';
import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
import { frenchProductPages } from '../data/french-products';
export const l = <T>(locale: EnquiryLocale, tr: T, en: T, fr?: T): T =>
  locale === 'tr' ? tr : locale === 'fr' ? (fr ?? en) : en;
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
const frenchPaths: Partial<Record<Section, string>> = {
  machines: 'produits',
  categories: 'categories',
  guides: 'guides',
  about: 'a-propos',
  contact: 'contact',
  privacy: 'confidentialite',
};
const slugs = (pages: Partial<Record<string, { slug: string }>>) =>
  Object.values(pages).map((page) => page!.slug);
const frenchSlugs: Partial<Record<Section, () => string[]>> = {
  machines: () => slugs(frenchProductPages),
  categories: () => slugs(frenchFamilies),
  guides: () => slugs(frenchGuides),
};
export const isFrenchPath = (pathname: string) => pathname.startsWith(withBase('/fr/'));
export function url(locale: EnquiryLocale, section?: Section, slug?: string) {
  if (locale === 'fr') {
    if (!section) return withBase('/fr/');
    if (slug ? frenchSlugs[section]?.().includes(slug) : frenchPaths[section])
      return withBase(`/fr/${frenchPaths[section]}/${slug ? `${slug}/` : ''}`);
    // The layout turns the remaining English addresses into French ones where a page exists.
    return url('en', section, slug);
  }
  return withBase(
    `/${locale}/${section ? `${paths[section][locale]}/` : ''}${slug ? `${slug}/` : ''}`,
  );
}
export const formatNumber = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-GB').format(value);
export const labels = (locale: EnquiryLocale) => ({
  machines: l(locale, 'Ürünler', 'Products', 'Produits'),
  brands: l(locale, 'Markalar', 'Brands'),
  guides: l(locale, 'Rehberler', 'Guides', 'Guides'),
  about: l(locale, 'Hakkımızda', 'About', 'À propos'),
  contact: l(locale, 'İletişim', 'Contact', 'Contact'),
  quote: l(locale, 'Teklif isteyin', 'Request a quote', 'Demander un devis'),
  explore: l(locale, 'Ürünleri keşfedin', 'Explore products'),
  new: l(locale, 'Ürün', 'Product'),
  used: l(locale, 'İkinci el ürün', 'Used product'),
  available: l(locale, 'Satışa açık', 'Available', 'Disponible'),
  reserved: l(locale, 'Rezerve', 'Reserved', 'Réservé'),
  sold: l(locale, 'Satıldı', 'Sold', 'Vendu'),
  sample: l(locale, 'İçerik önizlemesi', 'Content preview', 'Aperçu du contenu'),
  details: l(locale, 'Ürünü inceleyin', 'View product'),
  all: l(locale, 'Tüm ürünler', 'All products'),
  home: l(locale, 'Ana sayfa', 'Home', 'Accueil'),
});
