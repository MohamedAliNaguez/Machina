import { french } from './french-text';
import type { TranslatedLocale } from './site-locales';
import { spanish } from './spanish-text';
import type { Language } from './translated-text';

export const languages: Record<TranslatedLocale, Language> = { fr: french, es: spanish };
