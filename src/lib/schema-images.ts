import type { Machine } from './types';

/**
 * Pictures given to search engines for a product: its real photos, or, when it has none,
 * its illustrations marked as illustrations (owner decision, 30 December 2026).
 */
export function schemaImages(images: Machine['images'], address: (src: string) => string) {
  const approved = images.filter(
    (image) => !image.placeholder && image.rightsStatus === 'approved',
  );
  const photos = approved.filter((image) => !image.illustrative);
  if (photos.length) return photos.map((image) => address(image.src));
  if (!approved.length) return undefined;
  return approved.map((image) => ({
    '@type': 'ImageObject',
    url: address(image.src),
    contentUrl: address(image.src),
    // The same word in English and French.
    caption: 'Illustration',
  }));
}
