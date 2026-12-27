import { test } from 'node:test';
import assert from 'node:assert/strict';
import { repositoryContent } from '../src/data/repository';
import { addRepositoryListings, validateContent } from '../src/lib/content';
import { validateEnquirySetup } from '../src/lib/launch-enquiries';
import {
  productSearchIssues,
  articleSearchIssues,
  searchReleasePages,
  resolveSeoPage,
} from '../src/lib/seo';
import {
  frenchCatalogueAvailable,
  frenchEnglishEquivalent,
  frenchGuideAvailable,
  localizedGuideLink,
} from '../src/lib/french-release';
import { seoHeadState } from '../src/lib/seo-head';
import { cementUnloadingGuide } from '../src/data/cement-unloading';
import { initialGuideDrafts } from '../src/data/seo-editorial';
import type { Content, SeoFields } from '../src/lib/types';
const approved: SeoFields = {
  seoApproval: { en: 'approved', tr: 'approved' },
  seoTitle: { en: 'Test title', tr: 'Test title' },
  seoDescription: { en: 'Test description', tr: 'Test description' },
};
function approvedFixture(): Content {
  const content = structuredClone(repositoryContent);
  content.settings = {
    ...content.settings,
    identityVerified: true,
    privacyReviewed: true,
    manufacturerVerified: true,
    historyApproved: true,
    legalName: 'Fictional test company',
    address: 'Test-only address',
    about: { tr: 'Test', en: 'Test' },
    privacyNotice: { tr: 'Test', en: 'Test' },
    pageSeo: {
      home: structuredClone(approved),
      about: structuredClone(approved),
      contact: structuredClone(approved),
    },
  };
  content.categories.forEach((c) => {
    Object.assign(c, structuredClone(approved));
    c.editorial!.evidence = {
      en: 'Test-only production evidence',
      tr: 'Test-only production evidence',
    };
  });
  return content;
}
const release = { releaseReady: true, preview: false, noindex: false };
test('English supplier search requires exact-model, owner, technical and photo approval for the two eligible listings', () => {
  const content = structuredClone(repositoryContent);
  content.settings.searchReleaseMode = 'brand-only';
  content.settings.manufacturerVerified = false;
  const readyProducts = () =>
    searchReleasePages(content)
      .filter((page) => page.kind === 'product' && !page.issues.length)
      .map((page) => page.path)
      .sort();
  const ids = ['v-type-silobas', 'bnb-72-e', 'bnb-72-d'];
  for (const id of ids) {
    const machine = content.machines.find((product) => product.id === id)!;
    Object.assign(machine, structuredClone(approved), {
      sample: false,
      technicalReview: 'approved',
      modelVerified: true,
      images: [
        {
          src: '/test.webp',
          alt: { en: 'Test photo', tr: 'Test' },
          illustrative: false,
          rightsStatus: 'approved',
        },
      ],
    });
  }
  assert.deepEqual(readyProducts(), []);
  for (const id of ids)
    content.machines.find((machine) => machine.id === id)!.supplierSearchApproved = true;
  assert.deepEqual(readyProducts(), ['/en/products/bnb-72-e/', '/en/products/v-type-silobas/']);
  const bnb = content.machines.find((machine) => machine.id === 'bnb-72-e')!;
  bnb.modelVerified = false;
  assert.deepEqual(readyProducts(), ['/en/products/v-type-silobas/']);
  bnb.modelVerified = true;
  bnb.images[0].illustrative = true;
  assert.deepEqual(readyProducts(), ['/en/products/v-type-silobas/']);
  bnb.images[0].illustrative = false;
  bnb.technicalReview = 'pending';
  assert.deepEqual(readyProducts(), ['/en/products/v-type-silobas/']);
  assert.equal(
    seoHeadState(content, '/en/products/v-type-silobas/', undefined, { ...release, preview: true })
      .indexing,
    false,
  );
});
test('the five LPG products open to search only with their own approval and a real photograph', () => {
  const content = structuredClone(repositoryContent);
  content.settings.searchReleaseMode = 'brand-only';
  const own = [
    'lpg-bobtail',
    'lpg-bulk-storage-tank',
    'lpg-domestic-tank',
    'lpg-semi-trailer',
    'lpg-vaporiser',
  ];
  const others = ['lpg-dispenser-skid-system', 'lpg-scale-skid-system'];
  const ready = () =>
    searchReleasePages(content)
      .filter((page) => page.kind === 'product' && !page.issues.length)
      .map((page) => page.path)
      .sort();
  for (const id of [...own, ...others])
    Object.assign(
      content.machines.find((product) => product.id === id)!,
      structuredClone(approved),
      { sample: false, technicalReview: 'approved', modelVerified: true },
    );
  assert.deepEqual(ready(), []);
  for (const id of [...own, ...others])
    content.machines.find((product) => product.id === id)!.supplierSearchApproved = true;
  assert.deepEqual(
    ready(),
    own.map((id) => `/en/products/${id}/`),
  );
  const bobtail = content.machines.find((product) => product.id === 'lpg-bobtail')!;
  bobtail.images = bobtail.images.filter((image) => image.illustrative);
  assert.ok(!ready().includes('/en/products/lpg-bobtail/'));
});
test('the release check uses the repository LPG photos when Sanity has none', () => {
  const content = structuredClone(repositoryContent);
  const bobtail = content.machines.find((product) => product.id === 'lpg-bobtail')!;
  const photos = bobtail.images;
  bobtail.images = [];
  addRepositoryListings(content);
  assert.deepEqual(bobtail.images, photos);
  assert.equal(content.machines.length, repositoryContent.machines.length);
});
test('unverified repository content remains review-only with six families', () => {
  validateContent(repositoryContent, false);
  assert.equal(repositoryContent.machines.length, 24);
  assert.equal(repositoryContent.articles.length, 0);
  assert.equal(searchReleasePages(repositoryContent).filter((p) => !p.issues.length).length, 0);
  assert.throws(
    () => validateContent(repositoryContent, true, { enquiryProvider: 'formspree' }),
    /Launch blocked/,
  );
});
test('nine approved English company/category pages can launch while all products stay unapproved', () => {
  const content = approvedFixture();
  validateContent(content, true, { enquiryProvider: 'formspree' });
  const ready = searchReleasePages(content).filter((p) => !p.issues.length);
  assert.equal(ready.length, 9);
  assert.ok(ready.every((p) => ['home', 'about', 'contact', 'category'].includes(p.kind)));
  assert.throws(
    () => validateContent(content, true, { enquiryProvider: 'cloudflare' }),
    /challenge/,
  );
});
test('French publication requires review and both French approvals before emitting reciprocal alternates', () => {
  const content = approvedFixture();
  const page = (path: string, alternate: string) => seoHeadState(content, path, alternate, release);
  assert.equal(page('/en/', '/fr/').approvedAlternate, undefined);
  assert.equal(page('/fr/', '/en/').indexing, false);
  content.settings.frenchReleaseReviewed = true;
  for (const kind of ['home', 'contact'] as const) {
    const seo = content.settings.pageSeo![kind]!;
    seo.seoTitle!.fr = 'Titre de test';
    seo.seoDescription!.fr = 'Description de test';
    seo.seoApproval!.fr = 'approved';
  }
  assert.equal(page('/en/', '/fr/').approvedAlternate, '/fr/');
  assert.equal(page('/fr/', '/en/').approvedAlternate, '/en/');
  assert.equal(page('/fr/', '/en/').englishDefault, '/en/');
  assert.equal(page('/tr/', '/en/').indexing, false);
  assert.equal(page('/fr/about/', '/en/about/').indexing, false);
  content.settings.pageSeo!.contact!.seoApproval!.fr = 'pending';
  assert.equal(page('/fr/', '/en/').indexing, false);
  assert.equal(page('/en/', '/fr/').indexing, true);
});
test('French family pages stay out of a release until the owner approves them', () => {
  const content = approvedFixture();
  content.settings.frenchReleaseReviewed = true;
  for (const kind of ['home', 'contact'] as const) {
    const seo = content.settings.pageSeo![kind]!;
    seo.seoTitle!.fr = 'Titre de test';
    seo.seoDescription!.fr = 'Description de test';
    seo.seoApproval!.fr = 'approved';
  }
  const [en, fr] = ['/en/categories/silos/', '/fr/categories/silos-a-ciment/'];
  const page = (path: string, alternate?: string) =>
    seoHeadState(content, path, alternate, release);
  content.settings.frenchCatalogueApproved = false;
  assert.equal(frenchCatalogueAvailable(content, true), false);
  assert.equal(frenchCatalogueAvailable(content, false), true);
  assert.equal(frenchEnglishEquivalent(content, en, 'en', true), undefined);
  assert.equal(page(fr, en).indexing, false);
  assert.equal(page(en, fr).approvedAlternate, undefined);

  content.settings.frenchCatalogueApproved = true;
  assert.equal(frenchCatalogueAvailable(content, true), true);
  assert.equal(frenchEnglishEquivalent(content, en, 'en', true), fr);
  assert.equal(frenchEnglishEquivalent(content, fr, 'fr', true), en);
  assert.equal(frenchEnglishEquivalent(content, '/en/products/', 'en', true), '/fr/produits/');
  assert.equal(page(fr, en).indexing, true);
  assert.equal(page(fr, en).englishDefault, en);
  assert.equal(page(en, fr).approvedAlternate, fr);
  assert.equal(page('/fr/produits/', '/en/products/').indexing, false);

  // The French page follows its English original out of search.
  content.categories.find((c) => c.id === 'silos')!.seoApproval!.en = 'pending';
  assert.equal(page(fr, en).indexing, false);
});
test('catalogue, filters, empty guides, brands, design and preview pages never become indexable', () => {
  const content = approvedFixture();
  for (const path of [
    '/en/products/',
    '/tr/urunler/',
    '/en/products/?category=silos',
    '/en/guides/',
    '/en/brands/',
    '/design/loaders/',
  ])
    assert.equal(seoHeadState(content, path, undefined, release).indexing, false, path);
  assert.equal(
    seoHeadState(content, '/en/', '/tr/', { ...release, preview: true }).indexing,
    false,
  );
  assert.equal(
    seoHeadState(content, '/en/', '/tr/', { ...release, releaseReady: false }).indexing,
    false,
  );
});
test('category approval cannot bypass missing production evidence or untranslated copy', () => {
  const content = approvedFixture();
  const c = content.categories[0];
  c.editorial!.evidence!.en = '';
  assert.ok(
    resolveSeoPage(content, `/en/categories/${c.slug.en}/`).issues.some((i) =>
      i.includes('evidence'),
    ),
  );
  c.editorial!.evidence!.en = 'Test-only evidence';
  c.editorial!.sections[0].text.en = '';
  assert.ok(
    resolveSeoPage(content, `/en/categories/${c.slug.en}/`).issues.some((i) =>
      i.includes('explanation'),
    ),
  );
});
test('one genuine approved photograph and one complete language suffice for an individual product', () => {
  const content = approvedFixture();
  const p = content.machines[0];
  Object.assign(p, structuredClone(approved));
  p.sample = false;
  p.technicalReview = 'approved';
  p.published = ['en'];
  p.name.tr = '';
  p.summary.tr = '';
  p.description.tr = '';
  p.images = [
    { ...p.images[0], illustrative: false, placeholder: false, rightsStatus: 'approved' },
  ];
  assert.deepEqual(productSearchIssues(p, 'en'), []);
  validateContent(content, true, { enquiryProvider: 'formspree' });
  assert.ok(productSearchIssues(p, 'tr').includes('Publish this translation'));
  p.images[0].illustrative = true;
  assert.ok(productSearchIssues(p, 'en').some((i) => i.includes('genuine photograph')));
});
test('guide eligibility requires genuine authorship, review, publication dates and sources', () => {
  const a = structuredClone(initialGuideDrafts[0]);
  Object.assign(a, structuredClone(approved));
  assert.ok(articleSearchIssues(a, 'en').length > 0);
  a.imageAlt = { en: 'Test photo', tr: 'Test photo' };
  a.sample = false;
  a.author = 'Test author';
  a.reviewer = 'Test reviewer';
  a.publishedAt = '2025-01-01T00:00:00Z';
  a.reviewedAt = '2025-01-02T00:00:00Z';
  a.sources = [{ title: 'Test reference', url: 'https://example.com/reference' }];
  assert.deepEqual(articleSearchIssues(a, 'en'), []);
  a.reviewedAt = '2024-12-31T00:00:00Z';
  assert.deepEqual(
    articleSearchIssues(a, 'en'),
    [],
    'A technical review may legitimately precede first publication',
  );
  a.reviewedAt = '2099-01-01';
  assert.ok(articleSearchIssues(a, 'en').length > 0);
});

test('the English unloading guide can qualify for the brand release after article review', () => {
  const content = structuredClone(repositoryContent);
  content.settings.searchReleaseMode = 'brand-only';
  content.settings.manufacturerVerified = false;
  const article = {
    ...structuredClone(initialGuideDrafts[0]),
    ...structuredClone(approved),
    id: 'guide-cement-bulker-unloading',
    slug: { en: 'cement-bulker-unloading-compressor-selection', tr: 'test-unloading' },
    published: ['en', 'tr'] as Content['articles'][number]['published'],
    author: 'Test author',
    reviewer: 'Test reviewer',
    publishedAt: '2025-01-01',
    reviewedAt: '2025-01-02',
    imageAlt: { en: 'Test image', tr: 'Test image' },
    sources: [{ title: 'Test reference', url: 'https://example.com/reference' }],
    sample: true,
  };
  const other = {
    ...article,
    id: 'other-guide',
    slug: { en: 'other-guide', tr: 'other-guide' },
    sample: false,
  };
  content.articles = [article, other];
  const route = '/en/guides/cement-bulker-unloading-compressor-selection/';

  assert.equal(seoHeadState(content, route, undefined, release).indexing, false);
  article.sample = false;
  assert.equal(seoHeadState(content, route, undefined, release).indexing, true);
  assert.equal(
    seoHeadState(content, '/en/guides/other-guide/', undefined, release).indexing,
    false,
  );
  assert.equal(seoHeadState(content, '/en/guides/', undefined, release).indexing, false);
  assert.equal(
    seoHeadState(content, '/tr/rehberler/test-unloading/', undefined, release).indexing,
    false,
  );
});
test('a French guide stays out of a release until its own approval and links back to English', () => {
  const content = approvedFixture();
  content.settings.searchReleaseMode = 'brand-only';
  content.settings.manufacturerVerified = false;
  content.settings.frenchReleaseReviewed = true;
  content.settings.frenchCatalogueApproved = true;
  for (const kind of ['home', 'contact'] as const) {
    const seo = content.settings.pageSeo![kind]!;
    seo.seoTitle!.fr = 'Titre de test';
    seo.seoDescription!.fr = 'Description de test';
    seo.seoApproval!.fr = 'approved';
  }
  const guide = {
    ...cementUnloadingGuide(),
    ...structuredClone(approved),
    published: ['en' as const],
    author: 'Test author',
    reviewer: 'Test reviewer',
    publishedAt: '2025-01-01',
    reviewedAt: '2025-01-02',
    sample: false,
  };
  content.articles = [guide];
  const en = '/en/guides/cement-bulker-unloading-compressor-selection/';
  const fr = '/fr/guides/depotage-citerne-ciment-choix-compresseur/';
  const page = (path: string, alternate?: string) =>
    seoHeadState(content, path, alternate, release);
  const link = () => localizedGuideLink(content, guide, 'fr', true);

  content.settings.frenchGuidesApproved = false;
  assert.equal(frenchGuideAvailable(content, guide.id, true), false);
  assert.equal(frenchGuideAvailable(content, guide.id, false), true);
  assert.equal(frenchEnglishEquivalent(content, en, 'en', true), undefined);
  assert.equal(page(fr, en).indexing, false);
  assert.equal(page(en, fr).approvedAlternate, undefined);
  assert.deepEqual([link().href, link().hreflang], [en, 'en']);
  assert.match(link().french, /\(en anglais\)$/);

  content.settings.frenchGuidesApproved = true;
  assert.equal(frenchEnglishEquivalent(content, en, 'en', true), fr);
  assert.equal(frenchEnglishEquivalent(content, fr, 'fr', true), en);
  assert.equal(page(fr, en).indexing, true);
  assert.equal(page(en, fr).approvedAlternate, fr);
  assert.deepEqual([link().href, link().hreflang], [fr, undefined]);
  assert.doesNotMatch(link().french, /en anglais/);
  assert.ok(searchReleasePages(content).some((p) => p.path === fr && !p.issues.length));

  // The French guide follows its English original and the French family pages out of search.
  content.settings.frenchCatalogueApproved = false;
  assert.equal(frenchGuideAvailable(content, guide.id, true), false);
  content.settings.frenchCatalogueApproved = true;
  guide.seoApproval!.en = 'pending';
  assert.equal(page(fr, en).indexing, false);
});
test('five private editorial drafts cover the five families without fabricated reviewers or dates', () => {
  assert.equal(initialGuideDrafts.length, 5);
  assert.equal(new Set(initialGuideDrafts.map((g) => g.categoryId)).size, 5);
  for (const g of initialGuideDrafts) {
    assert.equal(g.sample, true);
    assert.equal(g.author, undefined);
    assert.equal(g.reviewer, undefined);
    assert.equal(g.publishedAt, undefined);
    assert.equal(g.seoApproval!.en, 'pending');
  }
});
test('static hosting requires an endpoint and unsupported hosting is rejected', () => {
  assert.equal(validateEnquirySetup({ hosting: 'github-pages', formId: 'test1234' }), 'formspree');
  assert.throws(() => validateEnquirySetup({ hosting: 'github-pages', formId: '' }), /Formspree/);
  assert.throws(() => validateEnquirySetup({ hosting: 'local' }), /production hosting/);
});

test('brand-only release indexes exactly Home and Contact without certifying missing company facts', () => {
  const content = structuredClone(repositoryContent);
  content.settings.searchReleaseMode = 'brand-only';
  content.settings.pageSeo = {
    home: structuredClone(approved),
    contact: structuredClone(approved),
    about: structuredClone(approved),
  };
  content.settings.identityVerified = false;
  content.settings.manufacturerVerified = false;
  content.settings.privacyReviewed = false;
  content.settings.legalName = '';
  content.settings.address = '';
  content.categories.forEach((c) => Object.assign(c, structuredClone(approved)));
  validateContent(content, true, { enquiryProvider: 'formspree' });
  assert.deepEqual(
    searchReleasePages(content)
      .filter((p) => !p.issues.length)
      .map((p) => p.path)
      .sort(),
    ['/en/', '/en/contact/'].sort(),
  );
  assert.equal(seoHeadState(content, '/en/', '/tr/', release).indexing, true);
  assert.equal(seoHeadState(content, '/en/about/', '/tr/hakkimizda/', release).indexing, false);
  const silos = content.categories.find((category) => category.id === 'silos')!;
  silos.referenceSearchApproved = true;
  assert.equal(
    seoHeadState(content, '/en/categories/silos/', '/tr/kategoriler/silolar/', release).indexing,
    true,
  );
  assert.equal(
    seoHeadState(content, '/en/categories/compressors/', '/tr/kategoriler/kompresorler/', release)
      .indexing,
    false,
  );
  assert.equal(
    seoHeadState(content, '/en/products/silos-25-30-50/', '/tr/urunler/silos-25-30-50/', release)
      .indexing,
    false,
  );
  silos.seoApproval!.tr = 'pending';
  assert.equal(
    seoHeadState(content, '/tr/kategoriler/silolar/', '/en/categories/silos/', release).indexing,
    false,
  );
  assert.equal(
    seoHeadState(content, '/en/', '/tr/', { ...release, preview: true }).indexing,
    false,
  );
  content.settings.manufacturerVerified = true;
  assert.throws(
    () => validateContent(content, true, { enquiryProvider: 'formspree' }),
    /manufacturing positioning/,
  );
  content.settings.manufacturerVerified = false;
  content.settings.email = '';
  assert.equal(seoHeadState(content, '/en/', '/tr/', release).indexing, false);
});
