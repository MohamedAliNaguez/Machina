import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { frenchFamilyNames, frenchGuideLinks, frenchGuideTitles } from '../src/data/french-copy';
import { frenchGuides } from '../src/data/french-guides';
import { frenchProductPages, frenchPageSearch } from '../src/data/french-products';
import { translateHtml, visibleText } from '../src/lib/translated-html';
import { french, frenchText } from '../src/lib/french-text';
import {
  frenchFamilies,
  frenchLpgGroups,
  frenchProducts,
  frenchSpacing,
} from '../src/data/french-catalogue';
import { lpgGroups } from '../src/data/lpg-buying';
import { productTypeIds } from '../src/data/product-types';
import { repositoryContent } from '../src/data/repository';

test('every equipment family has a French name', () => {
  assert.deepEqual(Object.keys(frenchFamilyNames), productTypeIds);
  assert.ok(Object.values(frenchFamilyNames).every((name) => name.trim()));
  assert.equal(new Set(Object.values(frenchFamilyNames)).size, productTypeIds.length);
});

test('every family has its own French address and search text of a usable length', () => {
  assert.deepEqual(Object.keys(frenchFamilies).sort(), [...productTypeIds].sort());
  const families = Object.values(frenchFamilies);
  for (const field of ['slug', 'title', 'description', 'heading'] as const)
    assert.equal(new Set(families.map((family) => family[field])).size, families.length, field);
  for (const family of families) {
    assert.match(family.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(`${family.title} | TECHNICSAN`.length <= 60, family.title);
    assert.ok(family.description.length >= 110, family.description);
    assert.ok(family.description.length <= 155, family.description);
    assert.ok(family.introduction && family.sections.length && family.questions.length);
  }
});

test('every catalogue product and LPG group has French card text', () => {
  for (const { id } of repositoryContent.machines.filter((machine) => machine.id !== 'silo-tank'))
    assert.ok(frenchProducts[id]?.name && frenchProducts[id].summary, id);
  for (const { id } of lpgGroups) assert.ok(frenchLpgGroups[id], id);
});

test('every product, guide and page has French search text of a usable length', () => {
  const products = repositoryContent.machines.filter((machine) => machine.id !== 'silo-tank');
  for (const { id } of products) assert.ok(frenchProductPages[id], id);
  const pages = [
    ...Object.values(frenchProductPages),
    ...Object.values(frenchGuides),
    ...Object.values(frenchPageSearch),
  ].map((page) => page!);
  for (const field of ['title', 'description'] as const)
    assert.equal(new Set(pages.map((page) => page[field])).size, pages.length, field);
  for (const page of pages) {
    assert.ok(`${page.title} | TECHNICSAN`.length <= 65, page.title);
    // The owner approved the shorter Contact text.
    assert.ok(page.description.length >= 70 && page.description.length <= 160, page.description);
  }
  for (const group of [frenchProductPages, frenchGuides]) {
    const slugs = Object.values(group).map((page) => page!.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});

test('every French guide has a title, a link label and its own figures', () => {
  for (const [id, guide] of Object.entries(frenchGuides)) {
    assert.ok(frenchGuideTitles[id] && frenchGuideLinks[id], id);
    for (const [english, translated] of Object.entries(guide!.figures)) {
      if (english.startsWith('/images/guides/')) assert.ok(existsSync(`public${english}`), english);
      assert.ok(existsSync(`public${translated}`), translated);
    }
  }
});

test('text without a translation is reported, never guessed', () => {
  assert.equal(frenchText('A sentence nobody has translated yet.'), undefined);
  assert.equal(frenchText('Available · A sentence nobody has translated yet.'), undefined);
  assert.equal(frenchText('Reviewed: 1 May 2031'), 'Version anglaise relue le 1er mai 2031');
  assert.equal(frenchText('View all 1,250 images'), 'Voir les 1\u202f250 photos');
  assert.equal(frenchText('1,500 × 1,000 mm'), '1\u202f500 × 1\u202f000\u00a0mm');
  assert.equal(frenchText('2.5 or 3 bar'), '2,5 ou 3\u00a0bar');
  assert.equal(frenchText('BNB 72-E'), 'BNB 72-E');
});

test('French pages translate text, attributes and links but keep marked English and scripts', () => {
  const options = {
    link: (href: string) => (href === '/en/contact/' ? '/fr/contact/' : href),
    figures: true,
  };
  const html = translateHtml(
    '<a href="/en/contact/" hreflang="en" aria-label="Close">Close</a><span lang="en">Close</span><script>const a = "Close";</script>',
    options,
    french,
  );
  assert.match(html, /<a href="\/fr\/contact\/"[^>]*aria-label="Fermer"[^>]*>Fermer<\/a>/);
  assert.doesNotMatch(html, /hreflang/);
  assert.match(html, /<span lang="en">Close<\/span><script>const a = "Close";<\/script>/);
  assert.ok(visibleText(html).includes('Fermer'));
});

test('French spacing keeps punctuation, numbers and units together', () => {
  assert.equal(
    frenchSpacing('Silos : 2 500 / 3 000 t ?'),
    'Silos\u00a0: 2\u202f500 / 3\u202f000\u00a0t\u00a0?',
  );
  assert.equal(frenchSpacing('30, 34 ou 37 m³'), '30, 34 ou 37\u00a0m³');
});
