import { test } from 'node:test';
import assert from 'node:assert/strict';
import { repositoryContent } from '../src/data/repository';
import { addRepositoryListings, applyOwnerApproval, validateContent } from '../src/lib/content';
import { validateEnquirySetup } from '../src/lib/launch-enquiries';
import { searchReleasePages } from '../src/lib/seo';
import { languageAlternates } from '../src/lib/page-routes';
import { ownerApproval } from '../src/data/owner-approval';
import { seoHeadState } from '../src/lib/seo-head';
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
/** Published content as the website sees it, with one complete guide. */
function published(): Content {
  const content = approvedFixture();
  content.settings.searchReleaseMode = 'brand-only';
  content.settings.manufacturerVerified = false;
  content.machines = content.machines.filter((machine) => machine.id !== 'silo-tank');
  content.articles = [
    {
      ...structuredClone(initialGuideDrafts[0]),
      id: 'guide-cement-bulker-unloading',
      slug: { en: 'cement-bulker-unloading-compressor-selection', tr: 'test-unloading' },
      published: ['en'],
      publishedAt: '2025-01-01',
      imageAlt: { en: 'Test image', tr: 'Test image' },
    },
  ];
  return applyOwnerApproval(content);
}
const open = (content: Content) =>
  searchReleasePages(content)
    .filter((page) => !page.issues.length)
    .map((page) => page.path);
test('the owner approval opens every complete page in English, French and Spanish', () => {
  const content = published();
  assert.deepEqual(
    searchReleasePages(content)
      .filter((page) => page.issues.length)
      .map((page) => [page.path, page.issues]),
    [],
  );
  const paths = open(content);
  const english = paths.filter((path) => path.startsWith('/en/'));
  assert.equal(paths.length, english.length * 3);
  for (const path of english) {
    const versions = { en: path, ...languageAlternates(content, path) };
    assert.deepEqual(Object.keys(versions), ['en', 'fr', 'es'], path);
    for (const [locale, address] of Object.entries(versions)) {
      assert.ok(paths.includes(address), address);
      const others = Object.entries(versions).filter(([other]) => other !== locale);
      const alternates = languageAlternates(content, address);
      assert.deepEqual(alternates, Object.fromEntries(others));
      const head = seoHeadState(content, address, alternates, release);
      assert.deepEqual([head.indexing, head.englishDefault], [true, path]);
      assert.deepEqual(
        head.approvedAlternates,
        others.map(([other, target]) => ({ locale: other, path: target })),
      );
    }
  }
});
test('a page the owner closes leaves search in every language', () => {
  const content = published();
  const path = '/en/products/bnb-72-e/';
  const before = open(content);
  ownerApproval.closedPages.push(path);
  try {
    const closed = [path, ...Object.values(languageAlternates(content, path))];
    assert.deepEqual(
      open(content),
      before.filter((page) => !closed.includes(page)),
    );
  } finally {
    ownerApproval.closedPages.pop();
  }
});
test('incomplete content stays out of search in every language', () => {
  const content = published();
  const closes = (path: string, change: () => void) => {
    const versions = [path, ...Object.values(languageAlternates(content, path))];
    assert.equal(versions.length, 3);
    for (const version of versions) assert.ok(open(content).includes(version), version);
    change();
    for (const version of versions) assert.ok(!open(content).includes(version), version);
  };
  closes('/en/categories/silos/', () => {
    content.categories.find((c) => c.id === 'silos')!.editorial!.sections[0].text.en = '';
  });
  closes('/en/products/lpg-bobtail/', () => {
    content.machines.find((p) => p.id === 'lpg-bobtail')!.images = [];
  });
  closes('/en/products/bnb-72-e/', () => {
    content.machines.find((p) => p.id === 'bnb-72-e')!.specs[0].value = '';
  });
  closes('/en/guides/cement-bulker-unloading-compressor-selection/', () => {
    content.articles[0].publishedAt = undefined;
  });
  assert.ok(!open(content).includes('/en/guides/'), 'An empty guide list stays closed');
});
test('approval never turns an illustration into a photograph or fills in missing facts', () => {
  const content = structuredClone(repositoryContent);
  const after = applyOwnerApproval(content);
  assert.deepEqual(
    after.machines.map((p) => [p.id, p.specs, p.images.map((i) => i.illustrative)]),
    content.machines.map((p) => [p.id, p.specs, p.images.map((i) => i.illustrative)]),
  );
  assert.equal(after.settings.manufacturerVerified, content.settings.manufacturerVerified);
  assert.equal(after.settings.legalName, content.settings.legalName);
});
test('brands, retired Turkish pages, design pages, previews and local builds stay out of search', () => {
  const content = published();
  for (const path of [
    '/en/brands/',
    '/tr/',
    '/tr/urunler/',
    '/design/loaders/',
    '/fr/marques/',
    '/es/marcas/',
  ])
    assert.equal(seoHeadState(content, path, {}, release).indexing, false, path);
  for (const state of [{ preview: true }, { releaseReady: false }])
    for (const path of ['/en/', '/fr/', '/es/'])
      assert.equal(seoHeadState(content, path, {}, { ...release, ...state }).indexing, false);
});
test('a release needs the public contact details and no manufacturing claim', () => {
  const content = published();
  validateContent(content, true, { enquiryProvider: 'formspree' });
  content.settings.manufacturerVerified = true;
  assert.throws(
    () => validateContent(content, true, { enquiryProvider: 'formspree' }),
    /manufacturing positioning/,
  );
  content.settings.manufacturerVerified = false;
  content.settings.email = '';
  assert.deepEqual(open(content), []);
});
test('the initial guide drafts carry no invented reviewers or dates', () => {
  assert.equal(initialGuideDrafts.length, 5);
  for (const guide of initialGuideDrafts) {
    assert.equal(guide.sample, true);
    assert.equal(guide.author, undefined);
    assert.equal(guide.reviewer, undefined);
    assert.equal(guide.publishedAt, undefined);
  }
});
test('static hosting requires an endpoint and unsupported hosting is rejected', () => {
  assert.equal(validateEnquirySetup({ hosting: 'github-pages', formId: 'test1234' }), 'formspree');
  assert.throws(() => validateEnquirySetup({ hosting: 'github-pages', formId: '' }), /Formspree/);
  assert.throws(() => validateEnquirySetup({ hosting: 'local' }), /production hosting/);
});
