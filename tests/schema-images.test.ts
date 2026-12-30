import assert from 'node:assert/strict';
import test from 'node:test';
import { schemaImages } from '../src/lib/schema-images';

const picture = (src: string, details = {}) => ({
  src,
  alt: { en: src, tr: src },
  illustrative: false,
  rightsStatus: 'approved' as const,
  ...details,
});
const address = (src: string) => 'https://technicsan.com' + src;
const illustration = (src: string) => ({
  '@type': 'ImageObject',
  url: address(src),
  contentUrl: address(src),
  caption: 'Illustration',
});

test('real photos are given to search engines without the illustrations', () => {
  assert.deepEqual(
    schemaImages([picture('/drawing.webp', { illustrative: true }), picture('/a.webp')], address),
    [address('/a.webp')],
  );
});
test('a product with no real photo gives its illustrations, marked as illustrations', () => {
  assert.deepEqual(
    schemaImages(
      [picture('/a.webp', { illustrative: true }), picture('/b.webp', { illustrative: true })],
      address,
    ),
    [illustration('/a.webp'), illustration('/b.webp')],
  );
});
test('placeholders and unapproved pictures are never given', () => {
  assert.equal(
    schemaImages(
      [
        picture('/placeholder.webp', { placeholder: true }),
        picture('/pending.webp', { rightsStatus: 'pending' }),
        picture('/pending-drawing.webp', { illustrative: true, rightsStatus: 'pending' }),
      ],
      address,
    ),
    undefined,
  );
});
