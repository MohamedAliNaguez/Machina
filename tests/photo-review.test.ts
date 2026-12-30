import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { applyPhotoReview, photoReviews } from '../src/data/photo-review';
import { repositoryContent } from '../src/data/repository';

const sanity = 'https://cdn.sanity.io/images/orvo6y9t/production/';
const photo = (src: string, illustrative = false) => ({
  src,
  alt: { en: src, tr: src },
  illustrative,
});
const product = (id: string, sources: string[]) => ({
  ...structuredClone(repositoryContent.machines[0]),
  id,
  images: sources.map((src) => photo(src)),
});
const shown = (id: string, sources: string[]) =>
  applyPhotoReview([product(id, sources)])[0].images.map((image) => image.src);

test('faulty photos are hidden and the chosen main photo comes first', () => {
  const folder = '/images/products/catalogue/';
  assert.deepEqual(
    shown(
      'bnb-72-d',
      ['cover', 'front', 'side', 'front-detail'].map((n) => `${folder}bnb-72-d-${n}.webp`),
    ),
    [
      '/images/products/retouched/bnb-72-d-main.webp',
      '/images/products/retouched/bnb-72-d-side.webp',
    ],
  );
});
test('Sanity photos are matched by file, so a replacement photo is left alone', () => {
  const faulty = `${sanity}662b1a9cd831ceabc6ea132bd101cf2e2693906b-1448x1086.webp`;
  const other = `${sanity}0000000000000000000000000000000000000000-1448x1086.webp`;
  assert.deepEqual(shown('bnb-72-e', [other, faulty]), [other]);
  assert.deepEqual(shown('bnb-72-e', [faulty]), [faulty], 'a product keeps its last photo');
  assert.deepEqual(shown('w-type-silobas', [faulty, other]), [faulty, other]);
});
test('only the reviewed silo photos gain the illustrative mark', () => {
  const reviewed = `${sanity}169385d9833523a2777ee013dfd146c0454589f6-1086x1448.webp`;
  const other = `${sanity}045eb50ee2badc074db5aee35368300938a03fbe-1086x1448.webp`;
  const [machine] = applyPhotoReview([product('silos-500-1000', [other, reviewed])]);
  assert.deepEqual(
    machine.images.map((image) => image.illustrative),
    [false, true],
  );
});
test('every corrected copy exists at its stated size and belongs to a shown photo', async () => {
  for (const [id, review] of Object.entries(photoReviews))
    for (const [name, [file, width, height]] of Object.entries(review.retouched ?? {})) {
      const image = await sharp(`public/images/products/retouched/${file}.webp`).metadata();
      assert.deepEqual([image.width, image.height], [width, height], file);
      assert.ok(!review.hidden?.includes(name), `${id} hides ${name}`);
    }
});
test('every product has an edited main photo, and generated pictures keep their name', () => {
  const edited = Object.entries(photoReviews).map(([id, review]) => {
    const files = Object.values(review.retouched ?? {}).map(([file]) => file);
    return files.find((file) => file === `${id}-main` || file === `${id}-illustration`);
  });
  assert.equal(edited.filter(Boolean).length, 29);
  assert.deepEqual(edited.filter((file) => file?.endsWith('-illustration')).sort(), [
    'lpg-dispenser-skid-system-illustration',
    'lpg-scale-skid-system-illustration',
  ]);
});
