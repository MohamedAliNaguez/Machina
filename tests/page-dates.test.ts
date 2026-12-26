import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentFingerprint, lastModified, updatePageDates } from '../scripts/page-dates.mjs';

const page = (text: string, extra = '') =>
  `<title>Silos</title><meta name="description" content="Cement silos"><main>${extra}<h1>${text}</h1></main>`;

test('page dates follow visible content and ignore scripts and markup', () => {
  const original = page('Cement silos');
  const rebuilt = page('Cement silos', '<script src="/_astro/new-hash.js"></script><!-- note -->');
  assert.equal(contentFingerprint(original), contentFingerprint(rebuilt));
  assert.notEqual(contentFingerprint(original), contentFingerprint(page('Steel silos')));
  assert.notEqual(
    contentFingerprint(original),
    contentFingerprint(original.replace('Cement silos"', 'New description"')),
  );
});

test('a changed page loses its date until the new content is recorded', () => {
  const dates = updatePageDates({}, [['/en/', page('Home')]], '2026-12-01');
  assert.equal(lastModified(dates, '/en/', page('Home')), '2026-12-01');
  assert.equal(lastModified(dates, '/en/', page('New home')), undefined);
  assert.equal(lastModified(dates, '/en/contact/', page('Contact')), undefined);
});

test('recording dates keeps unchanged pages and drops pages that left search', () => {
  const before = updatePageDates(
    {},
    [
      ['/en/', page('Home')],
      ['/en/old/', page('Old')],
      ['/en/contact/', page('Contact')],
    ],
    '2026-12-01',
  );
  const after = updatePageDates(
    before,
    [
      ['/en/', page('Home')],
      ['/en/contact/', page('Contact us')],
    ],
    '2026-12-20',
  );
  assert.deepEqual(Object.keys(after), ['/en/', '/en/contact/']);
  assert.equal(after['/en/'].lastmod, '2026-12-01');
  assert.equal(after['/en/contact/'].lastmod, '2026-12-20');
});
