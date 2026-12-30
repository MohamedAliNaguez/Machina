import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { key, submission } from '../scripts/seo/indexnow.mjs';

const sitemap =
  '<urlset><url><loc>https://technicsan.com/en/</loc><lastmod>2026-12-28</lastmod></url>' +
  '<url><loc>https://technicsan.com/en/a/?x=1&amp;y=2</loc><lastmod>2026-12-30</lastmod></url>' +
  '<url><loc>https://technicsan.com/fr/</loc></url></urlset>';

test('every sitemap page is submitted with the site key', () => {
  assert.deepEqual(submission(sitemap), {
    host: 'technicsan.com',
    key,
    keyLocation: `https://technicsan.com/${key}.txt`,
    urlList: [
      'https://technicsan.com/en/',
      'https://technicsan.com/en/a/?x=1&y=2',
      'https://technicsan.com/fr/',
    ],
  });
});
test('a start date leaves out pages that have not changed since', () => {
  assert.deepEqual(submission(sitemap, '2026-12-30').urlList, [
    'https://technicsan.com/en/a/?x=1&y=2',
  ]);
});
test('the key file on the website holds the key', async () => {
  assert.equal(await readFile(`public/${key}.txt`, 'utf8'), key);
});
