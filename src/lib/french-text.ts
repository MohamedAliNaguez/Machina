import { frenchSpacing } from '../data/french-catalogue';
import site from '../data/french/site.json';
import products from '../data/french/products.json';
import catalogue from '../data/french/catalogue.json';
import unloading from '../data/french-guides/cement-bulker-unloading.json';
import checklist from '../data/french-guides/cement-bulker-checklist.json';
import bulkerTypes from '../data/french-guides/cement-bulker-types.json';
import silo from '../data/french-guides/cement-silo-capacity.json';

/**
 * English to French text for every page. Site text comes first, so a short label in a guide
 * cannot change the meaning of the same label elsewhere.
 */
const sources: Record<string, string>[] = [
  site,
  products,
  catalogue,
  checklist,
  unloading,
  bulkerTypes,
  silo,
];

export const plainText = (value: string) => value.replace(/\s+/g, ' ').trim();
const number = /\d+(?:,\d{3})*(?:\.\d+)?/g;
const dictionary = new Map<string, string>();
for (const source of sources)
  for (const [english, french] of Object.entries(source)) {
    const key = plainText(english);
    if (!dictionary.has(key)) dictionary.set(key, frenchSpacing(french));
  }
// "View all {0} images" covers every count.
const patterns = new Map(
  [...dictionary]
    .filter(([english]) => /\{\d\}/.test(english))
    .map(([english, french]) => [english.replace(/\{\d\}/g, '{}'), french]),
);

const frenchNumber = (value: string) => value.replace(/,(?=\d{3})/g, '\u202f').replace('.', ',');

// Words that may appear beside figures. Anything else needs an entry in the dictionary.
const words: Record<string, string> = {
  or: 'ou',
  to: 'à',
  and: 'et',
  hp: 'ch',
  rpm: 'tr/min',
  days: 'jours',
  tonnes: 'tonnes',
  tonne: 'tonne',
};
const unit =
  /^(?:m|mm|cm|km|m³|m²|t|kg|g|kW|kWh|bar|MPa|kPa|psi|min|h|s|L|l|L\/min|m³\/min|m³\/h|kg\/h|kg\/m³|t\/h|t\/m³|°C|C|DN|EN|AD|EBS|ABS|µm|Ø\d*|[A-Z][A-Z0-9./-]*\d[A-Z0-9./-]*|[A-Z]{1,6}|TECHNICSAN|WhatsApp|PDF)$/;

/** Figures, units, model codes and addresses read the same in French, apart from the number format. */
function figures(text: string): string | undefined {
  if (/@|^https?:|^\+\d/.test(text)) return text;
  const tokens = text.match(/[\p{L}µ°Ø][\p{L}\d³²/.°-]*/gu) ?? [];
  if (!tokens.every((token) => words[token] || unit.test(token.replace(/[.,]$/, '')))) return;
  return frenchSpacing(
    text
      .replace(/\b(?:or|to|and|hp|rpm|days)\b/g, (word) => words[word])
      .replace(/(?<![A-Z\d-])\d+(?:,\d{3})*(?:\.\d+)?/g, frenchNumber),
  );
}

const months: Record<string, string> = {
  January: 'janvier',
  February: 'février',
  March: 'mars',
  April: 'avril',
  May: 'mai',
  June: 'juin',
  July: 'juillet',
  August: 'août',
  September: 'septembre',
  October: 'octobre',
  November: 'novembre',
  December: 'décembre',
};
const englishDate = new RegExp(`\\b(\\d{1,2}) (${Object.keys(months).join('|')}) (\\d{4})\\b`, 'g');

export interface FrenchOptions {
  /** Address of the French version of a page or image. */
  link: (href: string) => string;
  /** Whether plain figures use English formats and need converting. */
  figures: boolean;
}

/** The French for an English text, or undefined when nobody has translated it yet. */
export function frenchText(english: string, options = { figures: true }): string | undefined {
  const text = plainText(english);
  if (!text) return english;
  const exact = dictionary.get(text);
  if (exact !== undefined) return exact;
  const dates: string[] = [];
  const key = text.replace(englishDate, (_, day, month, year) => {
    dates.push(`${day === '1' ? '1er' : day} ${months[month]} ${year}`);
    return '{date}';
  });
  if (dates.length) {
    if (key === '{date}') return frenchSpacing(dates[0]);
    const dated = dictionary.get(key);
    if (dated) return frenchSpacing(dated.replace(/\{date\}/g, () => dates.shift() ?? ''));
  }
  if (text.includes(' · ')) {
    const parts = text.split(' · ').map((part) => frenchText(part, options));
    return parts.every((part) => part !== undefined) ? parts.join(' · ') : undefined;
  }
  if (dates.length) return;
  const values = key.match(number);
  if (values) {
    const pattern = patterns.get(key.replace(number, '{}'));
    if (pattern)
      return frenchSpacing(
        pattern.replace(/\{(\d)\}/g, (_, index) => frenchNumber(values[Number(index)] ?? '')),
      );
  }
  return options.figures ? figures(key) : undefined;
}

/** French text for data such as structured data, where each value stands alone. */
export function frenchValues<T>(value: T, options: FrenchOptions): T {
  if (typeof value === 'string') {
    // A timestamp is not a French number: its decimal point stays.
    if (/^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return value;
    if (/^(?:https?:\/)?\//.test(value)) return options.link(value) as T;
    return (frenchText(value, options) ?? value) as T;
  }
  if (Array.isArray(value)) return value.map((item) => frenchValues(item, options)) as T;
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        /^(?:@type|@context|originalFilename|email|telephone|sku|model)$/.test(key)
          ? item
          : key === 'inLanguage'
            ? 'fr'
            : frenchValues(item, options),
      ]),
    ) as T;
  return value;
}
