import test from 'node:test';
import assert from 'node:assert/strict';
import { repositoryContent } from '../src/data/repository';
import { relatedEquipment } from '../src/lib/related-equipment';
import { guidePresentation } from '../src/lib/guide-presentation';
import { validateContent } from '../src/lib/content';
import { initialGuideDrafts } from '../src/data/seo-editorial';

test('related equipment stays within a family unless a localized relationship was curated', () => {
  const machines = repositoryContent.machines;
  const product = machines.find((item) => item.id === 'lpg-bulk-storage-tank')!;
  const defaults = relatedEquipment(product, machines, 'en');
  assert.ok(defaults.length > 0 && defaults.length <= 3);
  assert.ok(
    defaults.every(
      ({ machine }) => machine.categoryId === product.categoryId && machine.id !== product.id,
    ),
  );
  const other = machines.find((item) => item.categoryId !== product.categoryId)!;
  const curated = {
    ...product,
    relatedEquipment: [
      { productId: other.id, relationship: { en: 'Explicit project relationship' } },
    ],
  };
  assert.equal(
    relatedEquipment(curated, machines, 'en')[0].relationship,
    'Explicit project relationship',
  );
  assert.deepEqual(relatedEquipment(curated, machines, 'tr'), []);
  assert.deepEqual(
    relatedEquipment(
      { ...product, relatedEquipment: [{ productId: product.id, relationship: { en: 'Self' } }] },
      machines,
      'en',
    ),
    [],
  );
});
test('guide card choices preserve article identity and keep local drafts out of production', () => {
  const article = { ...initialGuideDrafts[0], id: 'guide-cement-bulker-enquiry' };
  const production = guidePresentation(article, 'en', false);
  assert.equal(production.title, article.title.en);
  assert.equal(production.image, article.image);
  assert.equal(
    guidePresentation(article, 'en', true).image,
    '/images/guides/covers/quotation-trailer.webp',
  );
  const edited = {
    ...article,
    cardTitle: { en: 'Editor title' },
    cardImage: { src: '/images/guides/approved.svg', alt: { en: 'Approved cover' } },
  };
  assert.equal(guidePresentation(edited, 'en', true).title, 'Editor title');
  assert.equal(guidePresentation(edited, 'en', true).image, edited.cardImage.src);
  assert.equal(article.title.en, production.title);
  const cropped = guidePresentation(
    {
      ...edited,
      cardImage: {
        src: 'https://cdn.sanity.io/images/project/production/cover.jpg',
        alt: { en: 'Cropped cover' },
        dimensions: { width: 2000, height: 1000 },
        crop: { left: 0.1, right: 0.2, top: 0.1, bottom: 0.1 },
      },
    },
    'en',
    false,
  );
  assert.equal(new URL(cropped.image).searchParams.get('rect'), '200,100,1400,800');
});
test('optional presentation fields are validated without requiring a content migration', () => {
  assert.doesNotThrow(() => validateContent(repositoryContent, false));
  const bad = structuredClone(repositoryContent);
  bad.articles = [structuredClone(initialGuideDrafts[0])];
  bad.articles[0].cardImage = { src: 'javascript:alert(1)', alt: { en: 'Bad' } };
  assert.throws(() => validateContent(bad, false), /editorial cover/);
  const self = structuredClone(repositoryContent);
  self.machines[0].relatedEquipment = [
    { productId: self.machines[0].id, relationship: { en: 'Self' } },
  ];
  assert.throws(() => validateContent(self, false), /related equipment/);
});
