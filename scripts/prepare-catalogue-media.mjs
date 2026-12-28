import { readdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const products = JSON.parse(await readFile('src/data/catalogue-products.json', 'utf8'));
const catalogueMedia =
  /^\/images\/products\/(?:catalogue\/bnb-[^/]+|bnb-72-e-workshop|lpg\/.+|mixers\/wet-system-[^/]+)\.webp$/;
const yardCover = '/images/products/bnb-72-e-open-yard-cover.webp';
const trailerCover = '/images/products/lpg/catalogue/lpg-semi-trailer-technicsan.webp';
const paths = new Set(
  products
    .flatMap((product) => product.images)
    .filter((image) => !image.placeholder && catalogueMedia.test(image.src))
    .map((image) => image.src),
);
paths.add(yardCover);
// Corrected copies listed in src/data/photo-review.ts.
for (const file of await readdir('public/images/products/retouched'))
  if (!/-(?:320|640|800|960)\.webp$/.test(file)) paths.add(`/images/products/retouched/${file}`);

const variants = {};
for (const src of [...paths].sort()) {
  const input = `public${src}`;
  const { width: originalWidth } = await sharp(input).metadata();
  let widths = [320, 640, 800, 960];
  if (src === yardCover) widths = [320, 480, 640];
  if (src === trailerCover) widths = [320, 480, 640, 800, 960];
  if (src.includes('/mixers/')) widths = [320];
  const available = widths.filter((width) => width < originalWidth);
  for (const width of available) {
    const output = input.replace(/\.webp$/, `-${width}.webp`);
    if (src === yardCover || (src === trailerCover && width <= 640)) {
      const { width: existingWidth } = await sharp(output).metadata();
      if (existingWidth !== width) throw new Error(`Unexpected image width: ${output}`);
      continue;
    }
    await sharp(input)
      .resize({ width })
      .webp({ quality: width <= 320 ? 70 : 77, effort: 5 })
      .toFile(output);
  }
  if (available.length) variants[src] = [...available, originalWidth];
}
await writeFile('src/data/catalogue-image-widths.json', JSON.stringify(variants, null, 2) + '\n');
console.log(
  `Prepared responsive versions for ${Object.keys(variants).length} catalogue photographs.`,
);
