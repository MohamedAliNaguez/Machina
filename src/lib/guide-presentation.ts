import type { Article, Locale } from './types';
import { guidePresentationDrafts } from '../data/guide-presentation-drafts';

export function guidePresentation(
  article: Article,
  locale: Locale,
  localDrafts = import.meta.env?.DEV === true,
) {
  const draft = localDrafts ? guidePresentationDrafts[article.id] : undefined;
  const image = article.cardImage || draft?.cardImage;
  let src = image?.src || article.image;
  if (image?.crop && image.dimensions && src.startsWith('https://cdn.sanity.io/images/')) {
    const { width, height } = image.dimensions;
    const { top, bottom, left, right } = image.crop;
    if (
      [top, bottom, left, right].every(
        (value) => Number.isFinite(value) && value >= 0 && value < 1,
      ) &&
      top + bottom < 1 &&
      left + right < 1 &&
      width > 0 &&
      height > 0
    ) {
      const x = Math.round(left * width),
        y = Math.round(top * height);
      const cropWidth = Math.max(1, Math.round(width * (1 - right)) - x);
      const cropHeight = Math.max(1, Math.round(height * (1 - bottom)) - y);
      const url = new URL(src);
      url.searchParams.set('rect', [x, y, cropWidth, cropHeight].join(','));
      url.searchParams.set('w', '1200');
      url.searchParams.set('auto', 'format');
      src = url.href;
    }
  }
  return {
    title:
      article.cardTitle?.[locale]?.trim() || draft?.cardTitle?.[locale] || article.title[locale],
    image: src,
    alt: image?.alt?.[locale] || (image ? '' : article.imageAlt?.[locale]) || '',
  };
}
