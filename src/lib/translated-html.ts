import type { Language, TranslationOptions } from './translated-text';

const entities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  nbsp: '\u00a0',
};
export const decodeHtml = (value: string) =>
  value.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (entity, hex, decimal, name) =>
    hex || decimal
      ? String.fromCodePoint(hex ? parseInt(hex, 16) : Number(decimal))
      : (entities[name] ?? entity),
  );
const encodeText = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const encodeAttribute = (value: string) => encodeText(value).replaceAll('"', '&quot;');

/** Attributes that visitors read or hear, or that a script later puts on the page. */
export const textAttributes =
  /^(?:alt|title|label|placeholder|aria-label|data-show|data-hide|data-error|data-zoom-in|data-zoom-out|data-photo-alt|data-enquiry-hint|data-fixed-category-name)$/;
export const jsonAttributes = /^(?:data-photos|data-points|data-hotspots)$/;
const voidTags = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;

// Comments, scripts and styles are copied as they are.
const parts =
  /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</g;

/**
 * Translated version of a page body rendered by the English components. Text without a translation
 * stays in English, and scripts/check-translations.ts then stops the release and lists it.
 */
export function translateHtml(
  html: string,
  options: TranslationOptions,
  language: Language,
): string {
  const { link } = options;
  // Text inside an element marked lang="en", such as the slogan, is English on purpose.
  let untouched: { tag: string; depth: number } | undefined;
  return html.replace(parts, (part, raw) => {
    if (raw || part.startsWith('<!--') || part === '<') return part;
    if (!part.startsWith('<')) {
      const text = decodeHtml(part);
      if (untouched || !text.trim()) return part;
      const translated = language.text(text, options);
      if (translated === undefined) return part;
      return `${text.match(/^\s*/)![0]}${encodeText(translated)}${text.match(/\s*$/)![0]}`;
    }
    const [, closing, name] = part.match(/^<(\/?)([a-zA-Z][\w-]*)/)!;
    const tag = name.toLowerCase();
    const opens = !closing && !part.endsWith('/>') && !voidTags.test(tag);
    if (untouched?.tag === tag) {
      untouched.depth += closing ? -1 : opens ? 1 : 0;
      if (!untouched.depth) untouched = undefined;
    }
    if (closing || untouched) return part;
    if (opens && /\slang="en"/.test(part)) {
      untouched = { tag, depth: 1 };
      return part;
    }
    let translatedLink = false;
    const result = part.replace(
      /(\s)([\w:-]+)="([^"]*)"/g,
      (attribute, space, key: string, value: string) => {
        const write = (next: string) => `${space}${key}="${encodeAttribute(next)}"`;
        if (key === 'data-locale') return write(language.code);
        if (
          /^(?:href|src)$/.test(key) &&
          /^(?:https:\/\/(?:technicsan\.com|cdn\.sanity\.io))?\//.test(value)
        ) {
          const href = decodeHtml(value);
          const translated = link(href);
          translatedLink ||= translated !== href;
          return write(translated);
        }
        if (textAttributes.test(key)) {
          const translated = language.text(decodeHtml(value), options);
          return translated === undefined ? attribute : write(translated);
        }
        if (jsonAttributes.test(key))
          return write(JSON.stringify(language.values(JSON.parse(decodeHtml(value)), options)));
        return attribute;
      },
    );
    return translatedLink ? result.replace(/\shreflang="en"/, '') : result;
  });
}

/** Every text a visitor can read or hear on a page, leaving out parts marked as English on purpose. */
export function visibleText(html: string): string[] {
  const found = new Set<string>();
  const add = (value: string) => {
    const text = decodeHtml(value).replace(/\s+/g, ' ').trim();
    if (/\p{L}/u.test(text)) found.add(text);
  };
  let untouched: { tag: string; depth: number } | undefined;
  for (const [part, raw] of html.matchAll(parts)) {
    if (raw || part.startsWith('<!--') || part === '<') continue;
    if (!part.startsWith('<')) {
      if (!untouched) add(part);
      continue;
    }
    const [, closing, name] = part.match(/^<(\/?)([a-zA-Z][\w-]*)/)!;
    const tag = name.toLowerCase();
    const opens = !closing && !part.endsWith('/>') && !voidTags.test(tag);
    if (untouched?.tag === tag) {
      untouched.depth += closing ? -1 : opens ? 1 : 0;
      if (!untouched.depth) untouched = undefined;
    }
    if (closing || untouched) continue;
    if (/\slang="en"/.test(part)) {
      if (opens) untouched = { tag, depth: 1 };
      continue;
    }
    for (const [, key, value] of part.matchAll(/\s([\w:-]+)="([^"]*)"/g)) {
      if (textAttributes.test(key)) add(value);
      if (jsonAttributes.test(key))
        JSON.stringify(JSON.parse(decodeHtml(value)), (field, item) => {
          if (typeof item === 'string' && /^(?:en|alt|label|title|description)$/.test(field))
            add(item);
          return item;
        });
    }
  }
  return [...found];
}
