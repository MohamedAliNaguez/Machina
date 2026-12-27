import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { removeUnusedProductImages, unusedProductImages } from '../scripts/product-images.mjs';

test('only product photos used by a page are published', async () => {
  const dist = mkdtempSync(join(tmpdir(), 'technicsan-images-')).replaceAll('\\', '/');
  const write = (path: string, text = '') => {
    mkdirSync(dirname(join(dist, path)), { recursive: true });
    writeFileSync(join(dist, path), text);
  };
  try {
    const kept = [
      'lpg/catalogue/bobtail-3.webp',
      'lpg/catalogue/bobtail-3-320.webp',
      'cover-800.webp',
      'cover.webp',
      'silo-500-1000.webp',
      'styled.webp',
    ];
    const removed = ['lpg/bobtail-3.webp', 'lpg/bobtail-1.webp', 'lpg/bobtail-1-320.webp'];
    for (const path of [...kept, ...removed]) write(`images/products/${path}`);
    write('images/guides/chart.webp');
    write(
      'en/index.html',
      `<img src="/images/products/lpg/catalogue/bobtail-3.webp" srcset="/images/products/cover-800.webp 800w, /images/products/silo-500-1000.webp 900w"><script>{&quot;src&quot;:&quot;/images/products/cover.webp&quot;}</script>`,
    );
    write('_astro/site.css', 'a{background:url(/images/products/styled.webp)}');
    write('_astro/lightbox.js', '{"/images/products/lpg/bobtail-1.webp":[320,960]}');
    assert.deepEqual(
      await removeUnusedProductImages(dist),
      removed.map((path) => `/images/products/${path}`).sort(),
    );
    for (const path of kept) assert.ok(existsSync(join(dist, 'images/products', path)), path);
    for (const path of removed) assert.ok(!existsSync(join(dist, 'images/products', path)), path);
    assert.ok(existsSync(join(dist, 'images/guides/chart.webp')));
    assert.deepEqual(await unusedProductImages(dist), []);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});
