import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const source = process.argv[2];
if (!source) throw new Error('Provide the approved Lime Signature PNG as the first argument.');
await mkdir('public/images/brand', { recursive: true });
const metadata = await sharp(source).metadata();
if (metadata.width !== 1774 || metadata.height !== 887) {
  throw new Error('Use the approved 1774 × 887 artwork; its composition defines the CSS frame.');
}
for (const width of [440, 800, 1120, 1400, 1774]) {
  const output = `public/images/brand/pressure-lime-${width}.webp`;
  const result = await sharp(source)
    .resize({ width })
    .webp({ quality: 90, effort: 6 })
    .toFile(output);
  console.log(`${output}: ${result.size} bytes`);
}

// Bake the existing frame and edge fades into the static mobile artwork.
const frameMask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1774" height="550">
  <defs>
    <linearGradient id="horizontal"><stop stop-opacity="0"/><stop offset=".01"/><stop offset=".99"/><stop offset="1" stop-opacity="0"/></linearGradient>
    <linearGradient id="vertical" x2="0" y2="1"><stop stop-opacity="0"/><stop offset=".04"/><stop offset=".92"/><stop offset="1" stop-opacity="0"/></linearGradient>
    <mask id="edges" style="mask-type:alpha"><rect width="1774" height="550" fill="url(#horizontal)"/></mask>
  </defs>
  <rect width="1774" height="550" fill="url(#vertical)" mask="url(#edges)"/>
</svg>`);
const framed = await sharp(source)
  .extract({ left: 0, top: 155, width: 1774, height: 550 })
  .ensureAlpha()
  .composite([{ input: frameMask, blend: 'dest-in' }])
  .png()
  .toBuffer();
for (const width of [440, 800, 1120, 1400]) {
  const output = `public/images/brand/pressure-lime-framed-${width}.webp`;
  const result = await sharp(framed)
    .resize({ width })
    .webp({ quality: 88, effort: 6 })
    .toFile(output);
  console.log(`${output}: ${result.size} bytes`);
}
await mkdir('src/assets', { recursive: true });
const compactOutput = 'src/assets/pressure-lime-framed-mobile.avif';
const compact = await sharp(framed)
  .resize({ width: 800 })
  .avif({ quality: 55, effort: 6 })
  .toFile(compactOutput);
console.log(`${compactOutput}: ${compact.size} bytes`);
