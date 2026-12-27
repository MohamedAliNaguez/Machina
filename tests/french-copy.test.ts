import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { frenchFamilyNames, frenchGuideLinks, frenchGuideTitles } from '../src/data/french-copy';
import { frenchGuides } from '../src/data/french-guides';
import { frenchArticle } from '../src/lib/french-guides';
import {
  frenchFamilies,
  frenchLpgGroups,
  frenchProducts,
  frenchSpacing,
} from '../src/data/french-catalogue';
import { cementUnloadingGuide } from '../src/data/cement-unloading';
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

/** The unloading manuscript, with the three texts that were edited in Sanity after import. */
function publishedUnloadingGuide() {
  const edits: Record<string, string> = {
    'Cement bulker equipment':
      'Illustrative configuration: TECHNICSAN V-type cement bulker — rear three-quarter view',
    'Pressure represents the force exerted by the compressed air. It must be sufficient to support the intended conveying application while remaining within the approved operating limits of the equipment.':
      'Pressure is force per unit area. It must be sufficient to support the intended conveying application while remaining within the approved operating limits of the equipment.',
    'Duty-point air delivery per kW': 'Duty-point airflow per kW ((m³/h)/kW)',
  };
  return JSON.parse(JSON.stringify(cementUnloadingGuide()), (_, value) =>
    typeof value === 'string' ? (edits[value] ?? value) : value,
  ) as ReturnType<typeof cementUnloadingGuide>;
}

test('every French guide translates the whole English guide', () => {
  const guides = [publishedUnloadingGuide()];
  assert.deepEqual(
    Object.keys(frenchGuides),
    guides.map((guide) => guide.id),
  );
  for (const english of guides) {
    const { id } = english;
    const guide = frenchGuides[id];
    const french = frenchArticle(english);
    assert.match(guide!.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(`${guide!.title} | TECHNICSAN`.length <= 60, guide!.title);
    assert.ok(guide!.description.length >= 110 && guide!.description.length <= 155);
    assert.ok(frenchGuideTitles[id] && frenchGuideLinks[id], id);
    for (const figure of guide!.figures) assert.ok(existsSync(`public${figure}`), figure);
    assert.deepEqual(
      french.sections.map((section) => [section.tool, section.blocks?.map((block) => block.kind)]),
      english.sections.map((section) => [section.tool, section.blocks?.map((block) => block.kind)]),
    );
    for (const { href } of french.sections
      .flatMap((s) => s.blocks ?? [])
      .flatMap((b) => b.links ?? []))
      assert.match(href, /^\/fr\//);

    // A later edit to the English text must be noticed, not published in English on a French page.
    const edited = structuredClone(english);
    edited.sections[0].heading.en += ' (edited)';
    assert.throws(
      () => frenchArticle(edited),
      /Translate the changed English text.*\n.*\(edited\)/,
    );
  }
});

test('French spacing keeps punctuation, numbers and units together', () => {
  assert.equal(
    frenchSpacing('Silos : 2 500 / 3 000 t ?'),
    'Silos\u00a0: 2\u202f500 / 3\u202f000\u00a0t\u00a0?',
  );
  assert.equal(frenchSpacing('30, 34 ou 37 m³'), '30, 34 ou 37\u00a0m³');
});
