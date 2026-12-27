import { productSearchIssues } from '../src/lib/seo-policy';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleContent } from '../src/data/sample';
import { validateContent } from '../src/lib/content';
import { url } from '../src/lib/i18n';

test('sample catalogue is bilingual, navigable and explicitly unverified', () => {
  validateContent(sampleContent, false);
  assert.equal(sampleContent.machines.length, 24);
  assert.deepEqual(
    sampleContent.categories.map((category) => category.name.en),
    [
      'Cement bulker',
      'LPG catalog',
      'Compressors',
      'Mixers',
      'Silos',
      'Fuel Tankers & Storage Tanks',
    ],
  );
  assert.ok(
    sampleContent.machines.every(
      (product) =>
        (product.specs.length > 0 ||
          product.id === 'w-type-silobas' ||
          product.categoryId === 'mixers' ||
          product.categoryId === 'fuel-tankers-and-storage') &&
        product.technicalReview === 'pending',
    ),
  );
  assert.ok(
    sampleContent.machines.every(
      (m) =>
        m.sample &&
        m.images.every(
          (i) =>
            !i.sourceUrl &&
            !i.credit &&
            (i.rightsStatus === 'pending' ||
              [
                'lpg-semi-trailer',
                'lpg-bobtail',
                'lpg-domestic-tank',
                'lpg-bulk-storage-tank',
                'lpg-vaporiser',
              ].includes(m.id) ||
              (m.categoryId === 'mixers' &&
                i.src.startsWith('/images/products/mixers/') &&
                i.rightsStatus === 'approved') ||
              (m.id === 'v-type-silobas' &&
                i.src.startsWith('/images/products/technicsan/') &&
                i.rightsStatus === 'approved' &&
                i.illustrative)),
        ),
    ),
  );
  assert.equal(sampleContent.settings.identityVerified, false);
});
test('live build rejects sample data and unverified company identity', () => {
  assert.throws(() => validateContent(sampleContent, true), /Launch blocked/);
});
test('missing used-machine facts and missing translations fail validation', () => {
  const missingHours = structuredClone(sampleContent);
  missingHours.machines[0].kind = 'used';
  missingHours.machines[0].year = 2021;
  missingHours.machines[0].condition = { tr: 'Kontrol bekleniyor', en: 'Inspection pending' };
  assert.throws(() => validateContent(missingHours, false), /used-machine facts/);
  const missingTranslation = structuredClone(sampleContent);
  missingTranslation.machines[0].summary.en = '';
  assert.throws(() => validateContent(missingTranslation, false), /translation/);
});
test('duplicate routes and unsafe media URLs are rejected', () => {
  const duplicate = structuredClone(sampleContent);
  duplicate.machines[1].slug.en = duplicate.machines[0].slug.en;
  assert.throws(() => validateContent(duplicate, false), /Duplicate/);
  const invalid = structuredClone(sampleContent);
  invalid.machines[0].images[0].src = 'javascript:invalid';
  assert.throws(() => validateContent(invalid, false), /Invalid media/);
});
test('locale paths map matching content to its translated route', () => {
  assert.equal(url('tr', 'machines', 'kompresorler'), '/tr/urunler/kompresorler/');
  assert.equal(url('en', 'categories', 'compressors'), '/en/categories/compressors/');
  assert.equal(url('fr', 'contact'), '/fr/contact/');
  assert.equal(url('fr', 'machines'), '/fr/produits/');
  assert.equal(url('fr', 'machines', 'lpg-bobtail'), '/en/products/lpg-bobtail/');
  assert.equal(url('fr', 'categories', 'silos-a-ciment'), '/fr/categories/silos-a-ciment/');
});

test('catalogue rejects an additional product type and published models without verified specifications', () => {
  const extraType = structuredClone(sampleContent);
  extraType.categories.push({ ...extraType.categories[0], id: 'excavators' });
  assert.throws(() => validateContent(extraType, false), /approved TECHNICSAN product types/);
  const unverified = structuredClone(sampleContent);
  unverified.machines[0].sample = false;
  unverified.machines[0].specs = [];
  assert.throws(() => validateContent(unverified, false), /Incomplete machine/);
});

test('reference catalogue preserves all six families and treats missing source media honestly', () => {
  assert.deepEqual(
    Object.fromEntries(
      sampleContent.categories.map((category) => [
        category.id,
        sampleContent.machines.filter((product) => product.categoryId === category.id).length,
      ]),
    ),
    {
      'cement-bulker': 2,
      'lpg-catalog': 7,
      compressors: 4,
      mixers: 6,
      silos: 2,
      'fuel-tankers-and-storage': 3,
    },
  );
  assert.equal(
    sampleContent.machines.flatMap((product) => product.images).filter((image) => image.placeholder)
      .length,
    1,
  );
  assert.ok(
    !sampleContent.machines.some((product) => /^lpg-part-(?:8|62|63|64|93|94)$/.test(product.id)),
  );
  const mixers = sampleContent.machines.filter((product) => product.categoryId === 'mixers');
  assert.ok(
    mixers.every(
      (product) =>
        product.images.length === (product.id === 'wet-system' ? 14 : 3) &&
        new Set(product.images.map((image) => image.src)).size === product.images.length &&
        product.images[0].src === '/images/products/mixers/' + product.id + '.webp' &&
        product.images[0].illustrative &&
        product.images[0].label?.en === 'Edited reference image',
    ),
  );
  assert.doesNotMatch(JSON.stringify(mixers), /NTK|NTL|ntmakine/i);
});

test('source attribution, table shape and pending publication approvals are enforced', () => {
  const unsafe = structuredClone(sampleContent);
  unsafe.machines[0].reference = {
    publisher: 'Test source',
    url: 'javascript:alert(1)',
    retrievedAt: '2026-11-17',
    reviewStatus: 'pending',
  };
  assert.throws(() => validateContent(unsafe, false), /Invalid product reference/);
  const invalidTable = structuredClone(sampleContent);
  invalidTable.machines[0].specificationTable = {
    columns: ['A', 'B'],
    rows: [{ label: { en: 'Volume', tr: 'Hacim' }, values: ['1'] }],
  };
  assert.throws(() => validateContent(invalidTable, false), /Invalid specification table/);
  const pending = structuredClone(sampleContent);
  pending.settings = {
    ...pending.settings,
    identityVerified: true,
    privacyReviewed: true,
    legalName: 'Test Company',
    email: 'test@example.test',
    about: { tr: 'Test', en: 'Test' },
    privacyNotice: { tr: 'Test', en: 'Test' },
    turnstileSiteKey: 'test',
  };
  pending.machines = [pending.machines.find((product) => product.id === 'lpg-semi-trailer')!];
  pending.machines[0].sample = false;
  pending.machines[0].images.forEach((image) => {
    image.illustrative = false;
    image.placeholder = false;
  });
  assert.ok(
    productSearchIssues(pending.machines[0], 'en').some((issue) =>
      issue.includes('technical information'),
    ),
  );
});

test('public catalogue contains no supplier names, external brochures or private source metadata', () => {
  const banned = /tedsan|confidence|\bokt\b|ünal|unal-|nt[ -]?makin|gaslin|tricon|blackmer/i;
  assert.doesNotMatch(JSON.stringify(sampleContent.machines), banned);
  assert.ok(
    sampleContent.machines.every(
      (product) => !product.reference && !product.brochure && !product.brandId,
    ),
  );
  const fuelImageCounts: Record<string, number> = {
    'fuel-tanker-trailer': 3,
    'single-wall-fuel-storage-tank': 7,
    'double-wall-fuel-storage-tank': 4,
  };
  for (const product of sampleContent.machines) {
    if (product.categoryId === 'fuel-tankers-and-storage') {
      assert.equal(product.images.length, fuelImageCounts[product.id], product.id);
      assert.ok(
        product.images.every((image) => image.illustrative),
        product.id,
      );
    } else {
      assert.ok(product.images.length > 0, product.id);
    }
  }
  assert.ok(
    sampleContent.machines
      .flatMap((product) => product.images)
      .every(
        (image) =>
          image.src.startsWith('/images/products/catalogue/') ||
          image.src.startsWith('/images/products/fuel/') ||
          image.src.startsWith('/images/products/technicsan/') ||
          image.src.startsWith('/images/products/lpg/') ||
          image.src.startsWith('/images/products/mixers/') ||
          (image.src === '/images/products/bnb-72-e-workshop.webp' && image.illustrative) ||
          image.placeholder,
      ),
  );
});
