export const siteLocales = ['en', 'fr'] as const;
export type SiteLocale = (typeof siteLocales)[number];
export const defaultSiteLocale = 'en' satisfies SiteLocale;
export const localeNames = { en: 'English', fr: 'Français', tr: 'Türkçe (archive)' };
