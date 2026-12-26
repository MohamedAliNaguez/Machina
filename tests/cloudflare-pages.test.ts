import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSiteWorker } from '../deployment/cloudflare/worker.mjs';
import { repositoryContent } from '../src/data/repository';
import { turkishRetirement } from '../src/lib/turkish-retirement';

const assets = {
  ASSETS: {
    fetch: async (request: Request) =>
      new Response(new URL(request.url).pathname === '/missing/' ? 'Missing' : 'Static page', {
        status: new URL(request.url).pathname === '/missing/' ? 404 : 200,
      }),
  },
};
test('canonical redirects preserve the path and product query without open redirects', async () => {
  const worker = createSiteWorker(false, { '/en/products/legacy/': '/en/products/current/' });
  const www = await worker.fetch(
    new Request('https://www.technicsan.com/en/contact/?product=lpg-bobtail'),
    assets,
  );
  assert.equal(www.status, 308);
  assert.equal(
    www.headers.get('location'),
    'https://technicsan.com/en/contact/?product=lpg-bobtail',
  );
  const hostile = await worker.fetch(
    new Request('http://www.technicsan.com//example.com/path'),
    assets,
  );
  assert.equal(new URL(hostile.headers.get('location')!).hostname, 'technicsan.com');
  const root = await worker.fetch(new Request('https://technicsan.com/'), assets);
  assert.equal(root.status, 301);
  assert.equal(root.headers.get('location'), 'https://technicsan.com/en/');
  const alias = await worker.fetch(
    new Request('https://technicsan.com/en/products/legacy/?source=check'),
    assets,
  );
  assert.equal(alias.status, 301);
  assert.equal(
    alias.headers.get('location'),
    'https://technicsan.com/en/products/current/?source=check',
  );
});
test('retired Turkish URLs redirect by content identity or return 410 for known removed pages', async () => {
  const current = structuredClone(repositoryContent);
  const product = current.machines.find((item) => item.id === 'lpg-bobtail')!;
  product.slug.en = 'bulk-gas-bobtail';
  const removed = current.machines.splice(
    current.machines.findIndex((item) => item.id === 'bnb-72-e'),
    1,
  )[0];
  const worker = createSiteWorker(true, {}, [], {}, turkishRetirement(current, repositoryContent));
  const fetch = (path: string) =>
    worker.fetch(new Request(`https://technicsan.com${path}`), {
      ASSETS: { fetch: async () => new Response('Unknown route', { status: 404 }) },
    });
  const contact = await fetch('/tr/iletisim?product=lpg-bobtail');
  assert.equal(contact.status, 301);
  assert.equal(
    contact.headers.get('location'),
    'https://technicsan.com/en/contact/?product=lpg-bobtail',
  );
  const redirect = await fetch(`/tr/urunler/${product.slug.tr}/`);
  assert.equal(redirect.status, 301);
  assert.equal(
    redirect.headers.get('location'),
    'https://technicsan.com/en/products/bulk-gas-bobtail/',
  );
  const gone = await fetch(`/tr/urunler/${removed.slug.tr}/`);
  assert.equal(gone.status, 410);
  assert.equal(gone.headers.get('x-robots-tag'), 'noindex, follow');
  assert.equal((await fetch('/tr/unknown-route/')).status, 404);
});
test('preview URLs remain noindex after a selective production search release', async () => {
  const worker = createSiteWorker(true);
  for (const hostname of ['technicsan.pages.dev', 'abc.technicsan.pages.dev']) {
    const response = await worker.fetch(new Request(`https://${hostname}/en/`), assets);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow');
  }
  const ready = await worker.fetch(new Request('https://technicsan.com/en/'), assets);
  assert.equal(ready.headers.get('x-robots-tag'), null);
  assert.match(ready.headers.get('content-security-policy')!, /formspree.io/);
  const pending = await createSiteWorker(false).fetch(
    new Request('https://technicsan.com/en/'),
    assets,
  );
  assert.equal(pending.headers.get('x-robots-tag'), 'noindex, follow');
  const missing = await worker.fetch(new Request('https://technicsan.com/missing/'), assets);
  assert.equal(missing.status, 404);
});

test('staff browsers can opt out of Cloudflare analytics without changing public page headers', async () => {
  const worker = createSiteWorker(true);
  const assets = {
    ASSETS: {
      fetch: async () =>
        new Response('<p>Page</p>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
    },
  };
  const off = await worker.fetch(
    new Request('https://technicsan.com/analytics-preference/?cloudflare=off'),
    assets,
  );
  assert.equal(off.status, 303);
  assert.equal(off.headers.get('location'), '/en/');
  assert.equal(off.headers.get('x-robots-tag'), 'noindex, follow');
  const setCookie = off.headers.get('set-cookie')!;
  assert.match(setCookie, /^__Host-technicsan-no-analytics=1;.*Secure; HttpOnly/);
  const optedOut = await worker.fetch(
    new Request('https://technicsan.com/en/', {
      headers: { Cookie: `other=1; ${setCookie.split(';')[0]}` },
    }),
    assets,
  );
  assert.equal(optedOut.headers.get('cache-control'), 'private, no-store');
  assert.doesNotMatch(optedOut.headers.get('content-security-policy')!, /cloudflareinsights\.com/);
  assert.match(optedOut.headers.get('content-security-policy')!, /challenges\.cloudflare\.com/);
  assert.equal(optedOut.headers.get('x-robots-tag'), null);
  const publicPage = await worker.fetch(new Request('https://technicsan.com/en/'), assets);
  assert.match(
    publicPage.headers.get('content-security-policy')!,
    /static\.cloudflareinsights\.com/,
  );
  assert.equal(publicPage.headers.get('cache-control'), null);
  const on = await worker.fetch(
    new Request('https://technicsan.com/analytics-preference/?cloudflare=on'),
    assets,
  );
  assert.match(on.headers.get('set-cookie')!, /^__Host-technicsan-no-analytics=; Max-Age=0;/);
});
