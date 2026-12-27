import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frenchFamilyNames } from '../src/data/french-copy';
import { productTypeIds } from '../src/data/product-types';

test('every equipment family has a French name', () => {
  assert.deepEqual(Object.keys(frenchFamilyNames), productTypeIds);
  assert.ok(Object.values(frenchFamilyNames).every((name) => name.trim()));
  assert.equal(new Set(Object.values(frenchFamilyNames)).size, productTypeIds.length);
});
