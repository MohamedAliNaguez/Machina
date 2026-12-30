import assert from 'node:assert/strict';
import test from 'node:test';
import { repositoryContent } from '../src/data/repository';
import { familyComparison, lpgTankSizes } from '../src/lib/family-comparison';
import { familyProducts } from '../src/lib/family-products';

const compare = (family: string, locale: 'en' | 'fr' | 'es' | 'tr' = 'en') =>
  familyComparison(family, familyProducts(repositoryContent.machines, family, 'en'), locale);

test('family tables only repeat specifications published for the products', () => {
  for (const family of ['compressors', 'lpg-catalog', 'fuel-tankers-and-storage']) {
    const table = compare(family);
    assert.ok(table, `${family} has a table`);
    const products = familyProducts(repositoryContent.machines, family, 'en');
    for (const row of table.rows)
      for (const { product, value } of row.cells) {
        if (value === undefined) continue;
        const specs = products.find(({ id }) => id === product)!.specs;
        assert.ok(
          specs.some((spec) => spec.value === value),
          `${family}: ${product} does not publish "${value}"`,
        );
      }
  }
});

test('a missing specification stays empty instead of borrowing another product’s value', () => {
  const table = compare('compressors')!;
  const power = table.rows.find(({ label }) => label === 'Motor power')!;
  const value = (id: string) => power.cells.find(({ product }) => product === id)?.value;
  assert.equal(value('bnb-72-e'), '18.5 kW (25 hp)');
  assert.equal(value('bnb-72-d'), undefined);
});

test('the bulker table compares the published V-type and W-type configurations', () => {
  const table = compare('cement-bulker')!;
  assert.deepEqual(
    table.rows[0].cells.map(({ value }) => value),
    ['30, 34, 37 m³', '31, 34, 37, 40, 50, 56, 60 m³'],
  );
  const text = JSON.stringify(table);
  assert.doesNotMatch(text, /\d \d{3}/, 'thousands use one format');
});

test('French tables have French labels and number formats; other families have none', () => {
  const table = compare('compressors', 'fr')!;
  assert.ok(table.rows.some(({ label }) => label === 'Puissance du moteur'));
  assert.ok(!JSON.stringify(table).includes('10,200'));
  assert.equal(compare('silos'), undefined);
  assert.equal(compare('compressors', 'tr'), undefined);
});

test('Spanish tables have Spanish labels and number formats', () => {
  const table = compare('compressors', 'es')!;
  assert.equal(table.heading, 'Especificaciones de los compresores BNB 72 y BNB 102');
  assert.ok(table.rows.some(({ label }) => label === 'Potencia del motor'));
  assert.ok(!JSON.stringify(table).includes('10,200'));
});

test('LPG tank sizes are exact conversions of the published sizes', () => {
  assert.deepEqual(lpgTankSizes('10, 20, 21, 45, 60 and 115 m³'), [
    { cubicMetres: '10 m³', litres: '10,000 L', gallons: '2,642 US gal' },
    { cubicMetres: '20 m³', litres: '20,000 L', gallons: '5,283 US gal' },
    { cubicMetres: '21 m³', litres: '21,000 L', gallons: '5,548 US gal' },
    { cubicMetres: '45 m³', litres: '45,000 L', gallons: '11,888 US gal' },
    { cubicMetres: '60 m³', litres: '60,000 L', gallons: '15,850 US gal' },
    { cubicMetres: '115 m³', litres: '115,000 L', gallons: '30,380 US gal' },
  ]);
  assert.deepEqual(lpgTankSizes(undefined), []);
});
