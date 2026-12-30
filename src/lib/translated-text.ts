export const plainText = (value: string) => value.replace(/\s+/g, ' ').trim();
const number = /\d+(?:,\d{3})*(?:\.\d+)?/g;
const unit =
  /^(?:m|mm|cm|km|m³|m²|t|kg|g|kW|kWh|bar|MPa|kPa|psi|min|h|s|L|l|L\/min|m³\/min|m³\/h|kg\/h|kg\/m³|t\/h|t\/m³|°C|C|DN|EN|AD|EBS|ABS|µm|Ø\d*|[A-Z][A-Z0-9./-]*\d[A-Z0-9./-]*|[A-Z]{1,6}|TECHNICSAN|WhatsApp|PDF)$/;
const englishMonths = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const englishDate = new RegExp(`\\b(\\d{1,2}) (${englishMonths.join('|')}) (\\d{4})\\b`, 'g');

export interface TranslationOptions {
  /** Address of the translated version of a page or image. */
  link: (href: string) => string;
  /** Whether plain figures use English formats and need converting. */
  figures: boolean;
}
export interface Language {
  code: 'fr' | 'es';
  /** The translation of an English text, or undefined when nobody has translated it yet. */
  text: (english: string, options?: Pick<TranslationOptions, 'figures'>) => string | undefined;
  /** Translated data such as structured data, where each value stands alone. */
  values: <T>(value: T, options: TranslationOptions) => T;
}
interface LanguageDefinition {
  code: Language['code'];
  /** English to translated text. The first source that has a text wins. */
  sources: Record<string, string>[];
  /** Keeps numbers, units and punctuation together. */
  spacing: (text: string) => string;
  /** Writes an English number such as 1,250.5 in the language. */
  number: (value: string) => string;
  /** Words that may appear beside figures. Anything else needs an entry in the sources. */
  words: Record<string, string>;
  /** Writes a date; the month counts from 0. */
  date: (day: string, month: number, year: string) => string;
}

export function createLanguage(definition: LanguageDefinition): Language {
  const { code, sources, spacing, number: localNumber, words, date } = definition;
  const dictionary = new Map<string, string>();
  for (const source of sources)
    for (const [english, translation] of Object.entries(source)) {
      const key = plainText(english);
      if (!dictionary.has(key)) dictionary.set(key, spacing(translation));
    }
  // "View all {0} images" covers every count.
  const patterns = new Map(
    [...dictionary]
      .filter(([english]) => /\{\d\}/.test(english))
      .map(([english, translation]) => [english.replace(/\{\d\}/g, '{}'), translation]),
  );
  const word = new RegExp(`\\b(?:${Object.keys(words).join('|')})\\b`, 'g');

  /** Figures, units, model codes and addresses read the same, apart from the number format. */
  function figures(value: string): string | undefined {
    if (/^(?:\S+@\S+|https?:\S+|\+\d.*)$/.test(value)) return value;
    const tokens = value.match(/[\p{L}µ°Ø][\p{L}\d³²/.°-]*/gu) ?? [];
    if (!tokens.every((token) => words[token] || unit.test(token.replace(/[.,]$/, '')))) return;
    return spacing(
      value
        .replace(word, (found) => words[found])
        .replace(/(?<![A-Z\d-])\d+(?:,\d{3})*(?:\.\d+)?/g, localNumber),
    );
  }

  const text: Language['text'] = (english, options = { figures: true }) => {
    const plain = plainText(english);
    if (!plain) return english;
    const exact = dictionary.get(plain);
    if (exact !== undefined) return exact;
    const dates: string[] = [];
    const key = plain.replace(englishDate, (_, day, month, year) => {
      dates.push(date(day, englishMonths.indexOf(month), year));
      return '{date}';
    });
    if (dates.length) {
      if (key === '{date}') return spacing(dates[0]);
      const dated = dictionary.get(key);
      if (dated) return spacing(dated.replace(/\{date\}/g, () => dates.shift() ?? ''));
    }
    if (plain.includes(' · ')) {
      const parts = plain.split(' · ').map((part) => text(part, options));
      return parts.every((part) => part !== undefined) ? parts.join(' · ') : undefined;
    }
    if (dates.length) return;
    const found = key.match(number);
    if (found) {
      const pattern = patterns.get(key.replace(number, '{}'));
      if (pattern)
        return spacing(
          pattern.replace(/\{(\d)\}/g, (_, index) => localNumber(found[Number(index)] ?? '')),
        );
    }
    return options.figures ? figures(key) : undefined;
  };

  const values: Language['values'] = (value, options) => {
    type Value = typeof value;
    if (typeof value === 'string') {
      // A timestamp is not a number in the language: its decimal point stays.
      if (/^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return value;
      if (/^(?:https?:\/)?\//.test(value)) return options.link(value) as Value;
      return (text(value, options) ?? value) as Value;
    }
    if (Array.isArray(value)) return value.map((item) => values(item, options)) as Value;
    if (value && typeof value === 'object')
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          /^(?:@type|@context|originalFilename|email|telephone|sku|model)$/.test(key)
            ? item
            : key === 'inLanguage'
              ? code
              : values(item, options),
        ]),
      ) as Value;
    return value;
  };
  return { code, text, values };
}
