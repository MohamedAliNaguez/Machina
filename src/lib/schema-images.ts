import type { Machine } from './types';

/** Pictures generated from a text description are saved as `…-illustration.webp`. */
const isGenerated = (src: string) => /-illustration\.\w+$/.test(src.split(/[?#]/)[0]);

/**
 * Pictures given to search engines for a product: its photos, or, when none is marked as a photo,
 * the pictures it has (owner decision, 30 December 2026). A generated picture says that it is one.
 */
export function schemaImages(images: Machine['images'], address: (src: string) => string) {
  const approved = images.filter(
    (image) => !image.placeholder && image.rightsStatus === 'approved',
  );
  const photos = approved.filter((image) => !image.illustrative);
  const given = photos.length ? photos : approved;
  if (!given.length) return undefined;
  return given.map(({ src }) =>
    isGenerated(src)
      ? {
          '@type': 'ImageObject',
          url: address(src),
          contentUrl: address(src),
          // The same word in English and French; the layout translates it into Spanish.
          caption: 'Illustration',
        }
      : address(src),
  );
}
