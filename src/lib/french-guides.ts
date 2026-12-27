import { frenchSpacing } from '../data/french-catalogue';
import { frenchGuideTitles } from '../data/french-copy';
import { frenchGuides } from '../data/french-guides';
import unloading from '../data/french-guides/cement-bulker-unloading.json';
import type { Article, Localized } from './types';

/** French text for each English text in a guide, so a change to the English is noticed. */
const translations: Record<string, Record<string, string>> = {
  'guide-cement-bulker-unloading': unloading,
};

/**
 * A guide with French text in place of its English text, for pages that read it with recordLocale().
 * Throws when the English guide has text without a French version, rather than mixing languages.
 */
export function frenchArticle(article: Article): Article {
  const guide = frenchGuides[article.id];
  const text = translations[article.id];
  if (!guide || !text) throw new Error(`${article.id} has no French version`);
  const missing: string[] = [];
  const figures = [...guide.figures];
  const plain = (english?: string) => {
    if (!english?.trim()) return '';
    if (!text[english]) missing.push(english);
    return text[english] ?? english;
  };
  const localized = (value?: Partial<Localized>): Localized => ({
    en: frenchSpacing(plain(value?.en)),
    tr: '',
  });
  const french: Article = {
    ...article,
    slug: { en: guide.slug, tr: '' },
    title: { en: frenchSpacing(frenchGuideTitles[article.id]), tr: '' },
    cardTitle: undefined,
    cardImage: article.cardImage && {
      ...article.cardImage,
      alt: localized(article.cardImage.alt),
    },
    excerpt: localized(article.excerpt),
    tag: localized(article.tag),
    imageAlt: localized(article.imageAlt),
    publishedAt: guide.publishedAt,
    sections: article.sections.map((section) => ({
      ...section,
      heading: localized(section.heading),
      text: localized(section.text),
      blocks: section.blocks?.map((block) => ({
        ...block,
        text: localized(block.text),
        caption: localized(block.caption),
        items: block.items?.map(localized),
        columns: block.columns?.map(localized),
        rows: block.rows?.map((row) => ({ cells: row.cells.map(localized) })),
        links: block.links?.map((link) => ({
          label: localized(link.label),
          href: plain(link.href),
        })),
        image:
          block.kind === 'figure' && block.image
            ? { src: figures.shift() ?? '', alt: localized(block.image.alt) }
            : block.image,
      })),
    })),
  };
  const figureCount = french.sections
    .flatMap((section) => section.blocks ?? [])
    .filter((block) => block.kind === 'figure').length;
  if (missing.length)
    throw new Error(`Translate the changed English text of ${article.id}:\n${missing.join('\n')}`);
  if (figureCount !== guide.figures.length)
    throw new Error(`${article.id} needs ${figureCount} French figures`);
  return french;
}
