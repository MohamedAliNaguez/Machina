import catalogueImageWidths from '../data/catalogue-image-widths.json';

const localWidths: Record<string, number[]> = catalogueImageWidths;
const sanityWidths = [320, 480, 640, 720, 800, 960, 1440, 1920];
export const catalogueCardImageSizes = '(max-width: 640px) 90vw, (max-width: 1024px) 44vw, 30vw';

function localProductWidths(src: string) {
  if (!src.startsWith('/') || src.startsWith('//')) return;
  const asset = src.indexOf('/images/products/');
  if (asset !== -1) return localWidths[src.slice(asset)];
}

function localVariant(src: string, width: number, originalWidth: number) {
  return width === originalWidth ? src : src.replace(/\.webp$/, `-${width}.webp`);
}

export function productImageUrl(src: string, width: number) {
  const widths = localProductWidths(src);
  if (widths) {
    const originalWidth = widths[widths.length - 1];
    return localVariant(src, widths.find((size) => size >= width) ?? originalWidth, originalWidth);
  }
  if (!src.startsWith('https://cdn.sanity.io/images/')) return src;
  const url = new URL(src);
  url.searchParams.set('w', String(width));
  url.searchParams.set('fit', 'max');
  url.searchParams.set('auto', 'format');
  url.searchParams.set('q', width <= 960 ? '78' : '85');
  return url.href;
}
export function productImageSrcset(src: string, intrinsicWidth?: number) {
  const widths = localProductWidths(src);
  if (widths) {
    const originalWidth = widths[widths.length - 1];
    return widths.map((width) => `${localVariant(src, width, originalWidth)} ${width}w`).join(', ');
  }
  if (!src.startsWith('https://cdn.sanity.io/images/')) return;
  const candidates =
    intrinsicWidth && intrinsicWidth < 1920
      ? [...sanityWidths.filter((width) => width < intrinsicWidth), intrinsicWidth]
      : sanityWidths;
  return candidates.map((width) => `${productImageUrl(src, width)} ${width}w`).join(', ');
}
