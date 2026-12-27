import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frenchFamilyNames } from '../src/data/french-copy';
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

test('French spacing keeps punctuation, numbers and units together', () => {
  assert.equal(
    frenchSpacing('Silos : 2 500 / 3 000 t ?'),
    'Silos\u00a0: 2\u202f500 / 3\u202f000\u00a0t\u00a0?',
  );
  assert.equal(frenchSpacing('30, 34 ou 37 m³'), '30, 34 ou 37\u00a0m³');
});
