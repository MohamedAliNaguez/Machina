import type { EnquiryLocale } from './types';

/**
 * The text for a locale. Text left out in a language falls back to English, which the layout
 * translates on French and Spanish pages. Text that a script writes needs every language here.
 */
export const l = <T>(locale: EnquiryLocale, tr: T, en: T, fr?: T, es?: T): T =>
  locale === 'tr' ? tr : ((locale === 'fr' ? fr : locale === 'es' ? es : en) ?? en);

const formats = { tr: 'tr-TR', en: 'en-GB', fr: 'fr-FR', es: 'es-ES' };
/** Writes numbers for a locale. Spanish groups long numbers with a space, as its pages do. */
export function numberFormat(locale: EnquiryLocale, options?: Intl.NumberFormatOptions) {
  const { format } = new Intl.NumberFormat(formats[locale], options);
  return (value: number) =>
    locale === 'es' ? format(value).replaceAll('.', '\u202f') : format(value);
}
/** The locale a script finds on its element. */
export const scriptLocale = (value?: string): EnquiryLocale =>
  value === 'tr' || value === 'fr' || value === 'es' ? value : 'en';
