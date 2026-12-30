export const siteLocales = ['en', 'fr', 'es'] as const;
export type SiteLocale = (typeof siteLocales)[number];
export const defaultSiteLocale = 'en' satisfies SiteLocale;
/** Languages whose pages are the English pages, translated by the layout. */
export type TranslatedLocale = Exclude<SiteLocale, typeof defaultSiteLocale>;
export const translatedLocales = ['fr', 'es'] as const satisfies TranslatedLocale[];
/** English names, for messages to the people who maintain the site. */
export const translatedNames = { fr: 'French', es: 'Spanish' } satisfies Record<
  TranslatedLocale,
  string
>;
export const localeNames = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  tr: 'Türkçe (archive)',
};
