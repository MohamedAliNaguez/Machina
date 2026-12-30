import assert from 'node:assert/strict';
import test from 'node:test';
import { frenchValues } from '../src/lib/french-text';
import { itemList, modifiedDate } from '../src/lib/page-schema';

test('a list names its items in page order', () => {
  assert.deepEqual(
    itemList('https://technicsan.com/en/products/#equipment-list', 'Products', [
      { name: 'Silo', url: 'https://technicsan.com/en/products/silo/' },
      { name: 'Mixer', url: 'https://technicsan.com/en/products/mixer/' },
    ]),
    [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': 'https://technicsan.com/en/products/#equipment-list',
        name: 'Products',
        numberOfItems: 2,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Silo',
            url: 'https://technicsan.com/en/products/silo/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Mixer',
            url: 'https://technicsan.com/en/products/mixer/',
          },
        ],
      },
    ],
  );
});
test('an empty list is left out', () => {
  assert.deepEqual(itemList('https://technicsan.com/en/products/#equipment-list', 'None', []), []);
});
test('a guide is modified on the latest of its publication, review and page change', () => {
  const published = '2026-11-26T14:51:53.967Z';
  const reviewed = '2026-12-23T09:18:26.216Z';
  assert.equal(modifiedDate(published, reviewed, '2026-12-28'), '2026-12-28');
  assert.equal(modifiedDate(published, undefined, '2026-12-28'), '2026-12-28');
  assert.equal(modifiedDate(published, reviewed, '2026-12-01'), reviewed);
  assert.equal(modifiedDate(published, null, undefined), published);
  assert.equal(modifiedDate(undefined, reviewed, '2026-12-28'), undefined, 'not published yet');
});
test('timestamps stay valid in French data', () => {
  const options = { link: (href: string) => href, figures: true };
  assert.deepEqual(
    frenchValues({ datePublished: '2026-11-27T11:23:04.290Z', value: '1.5' }, options),
    { datePublished: '2026-11-27T11:23:04.290Z', value: '1,5' },
  );
});
