import type { EnquiryLocale, Locale } from './types';
import { withBase } from './paths';
import { frenchFamilies } from '../data/french-catalogue';
import { frenchGuides } from '../data/french-guides';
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
export function url(locale: EnquiryLocale, section?: Section, slug?: string) {
  if (locale === 'fr') {
    if (!section) return withBase('/fr/');
    if (section === 'contact') return withBase('/fr/contact/');
    // Product pages have no French version yet, so only the list has a French address.
    if (section === 'machines' && !slug) return withBase('/fr/produits/');
    if (section === 'categories' && Object.values(frenchFamilies).some((f) => f.slug === slug))
      return withBase(`/fr/categories/${slug}/`);
    if (section === 'guides' && Object.values(frenchGuides).some((g) => g?.slug === slug))
      return withBase(`/fr/guides/${slug}/`);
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
  guides: l(locale, 'Rehberler', 'Guides'),
  about: l(locale, 'Hakkımızda', 'About'),
  contact: l(locale, 'İletişim', 'Contact', 'Contact'),
  quote: l(locale, 'Teklif isteyin', 'Request a quote', 'Demander un devis'),
  explore: l(locale, 'Ürünleri keşfedin', 'Explore products'),
  new: l(locale, 'Ürün', 'Product'),
  used: l(locale, 'İkinci el ürün', 'Used product'),
  available: l(locale, 'Satışa açık', 'Available'),
  reserved: l(locale, 'Rezerve', 'Reserved'),
  sold: l(locale, 'Satıldı', 'Sold'),
  sample: l(locale, 'İçerik önizlemesi', 'Content preview', 'Aperçu du contenu'),
  details: l(locale, 'Ürünü inceleyin', 'View product'),
  all: l(locale, 'Tüm ürünler', 'All products'),
  home: l(locale, 'Ana sayfa', 'Home', 'Accueil'),
});
