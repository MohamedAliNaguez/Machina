import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

test('fuel equipment shows its galleries and carries the product into the quote form', async ({
  page,
}) => {
  const family = 'fuel-tankers-and-storage';
  const names = [
    'Fuel tanker trailer',
    'Single-wall fuel storage tank',
    'Double-wall fuel storage tank',
  ];
  const hints = ['target payload', 'Separate containment', 'Interwall monitoring'];
  const gallerySizes = [3, 5, 4];
  await page.goto(`/en/categories/${family}/`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Fuel tanker trailers and storage tanks',
  );
  await expect(page.locator('[data-machine-card]')).toHaveCount(3);
  await expect(page.locator('[data-machine-card] img')).toHaveCount(3);
  for (const [index, name] of names.entries()) {
    await page.getByRole('heading', { name, exact: true }).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    const imageCount = gallerySizes[index];
    await expect(page.locator('[data-product-photo]')).toHaveCount(imageCount);
    await expect(page.locator('[data-product-photo-count]')).toHaveText(`1 / ${imageCount}`);
    await page.locator('[data-product-photo-step="1"]').click();
    await expect(page.locator('[data-product-photo-count]')).toHaveText(`2 / ${imageCount}`);
    await page.locator('[data-primary-quote]').click();
    await expect(page.locator('[data-context-model]')).toHaveText(name);
    await expect(page.locator('[data-context-image]')).toBeVisible();
    await expect(page.locator('#product-enquiry-hint')).toContainText(hints[index]);
    await page.goto(`/en/categories/${family}/`);
  }
});

test('English product routes and the six catalogue filters work', async ({ page }) => {
  await page.goto('/en/products/bnb-72-e/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.languages a')).toHaveAttribute(
    'href',
    '/fr/produits/compresseur-electrique-bnb-72-e/',
  );
  await page.goto('/en/products/?category=cement-bulker,lpg-catalog');
  await expect(page.locator('[data-machine-card]:visible')).toHaveCount(
    await page
      .locator(
        '[data-machine-card][data-category="cement-bulker"], [data-machine-card][data-category="lpg-catalog"]',
      )
      .count(),
  );
  await expect(page.locator('[data-filter="category"]')).toHaveCount(6);
  await page.getByRole('searchbox').fill('no-such-model');
  await expect(
    page.getByRole('heading', { name: 'No products match these filters' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Clear search', exact: true }).click();
  await expect(page.locator('[data-machine-card]:visible')).toHaveCount(
    await page
      .locator(
        '[data-machine-card][data-category="cement-bulker"], [data-machine-card][data-category="lpg-catalog"]',
      )
      .count(),
  );
  await page.getByRole('button', { name: 'Reset filters', exact: true }).first().click();
  await expect(page.locator('[data-machine-card]:visible')).toHaveCount(
    await page.locator('[data-machine-card]').count(),
  );
  await page.getByText('Filter by family', { exact: true }).click();
  await page.getByRole('checkbox', { name: 'Compressors', exact: true }).check();
  await expect(page).toHaveURL(/category=compressors$/);
  await expect(page.locator('[data-machine-card]:visible')).toHaveCount(4);
});
test('enquiry validates, saves locally and never claims an email was sent', async ({ page }) => {
  // Exercise the secure-random fallback for browsers/origins without randomUUID().
  await page.addInitScript(() => {
    Object.defineProperty(Crypto.prototype, 'randomUUID', { value: undefined, configurable: true });
  });
  await page.goto('/en/contact/?product=v-type-silobas');
  await expect(page.getByLabel('Product of interest')).toHaveValue('v-type-silobas');
  await expect(page.getByRole('link', { name: /Français/ })).toHaveAttribute(
    'href',
    /product=v-type-silobas/,
  );
  await page.getByRole('button', { name: 'Remove product', exact: true }).click();
  await expect(page.getByRole('link', { name: /Français/ })).not.toHaveAttribute(
    'href',
    /product=/,
  );
  await page.getByLabel('Product of interest').selectOption('v-type-silobas');
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.locator('[aria-invalid="true"]').first()).toBeFocused();
  await page.getByLabel('Name *').fill('Sample browser test');
  await page.getByLabel('Email', { exact: true }).fill('browser@example.test');
  await page
    .getByLabel('Message *')
    .fill('This is a sample equipment enquiry for browser testing.');
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toContainText('saved to the local preview');
});
test('network failure preserves the form and retry remains possible', async ({ page }) => {
  await page.goto('/fr/contact/');
  await page.getByLabel('Nom *').fill('Acheteur de test');
  await page.getByLabel('E-mail', { exact: true }).fill('example@example.test');
  await page
    .getByLabel('Message *')
    .fill('Je souhaite obtenir des renseignements sur votre catalogue.');
  await page.route('**/api/enquiries', (route) => route.abort());
  await page.getByRole('button', { name: 'Envoyer la demande' }).click();
  await expect(page.getByRole('status')).toContainText('Vos informations restent');
  await expect(page.getByLabel('Nom *')).toHaveValue('Acheteur de test');
  await expect(page.getByRole('button', { name: 'Envoyer la demande' })).toBeEnabled();
});

test('curated catalogue preserves filter and search state and excludes archived products', async ({
  page,
}) => {
  await page.goto('/en/products/?category=lpg-catalog&page=2');
  await expect(page.locator('[data-results-count]')).toContainText('7 results');
  await expect(page).not.toHaveURL(/page=/);
  await expect(page.getByRole('button', { name: 'Next page', exact: true })).toHaveCount(0);
  await expect(page).toHaveURL(/category=lpg-catalog$/);
  await page.getByRole('searchbox').fill('bobtail');
  await expect(page.locator('[data-machine-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-machine-card]:visible')).toHaveAttribute(
    'data-id',
    'lpg-bobtail',
  );
  const response = await page.goto('/en/products/lpg-part-10/');
  expect(response?.status()).toBe(404);
});

test('source gallery, configurations, product quote context and mobile tables work', async ({
  page,
}) => {
  await page.goto('/en/products/wet-system/');
  await expect(
    page.getByRole('heading', { name: 'Wet-system concrete mixer', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Model configurations', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('table', { name: /Model configurations/ }).locator('tbody tr'),
  ).toHaveCount(13);
  await expect(page.locator('.product-reference')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('link', { name: 'Request a quote', exact: true }).last().click();
  await expect(page.getByLabel('Product of interest')).toHaveValue('wet-system');
  await page.goto('/en/products/v-type-silobas/');
  const secondPhoto = page.getByRole('button', { name: 'Side profile', exact: true });
  const target = (await secondPhoto.getAttribute('data-product-photo'))!;
  const targetAlt = (await secondPhoto.getAttribute('data-photo-alt'))!;
  await secondPhoto.click();
  await expect(page.locator('#product-main-image')).toHaveAttribute('alt', targetAlt);
  await expect(page.locator('[data-gallery-open]')).toHaveAttribute('href', target);
  await expect(secondPhoto).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/en/products/nt-wet-system/');
  await expect(page).toHaveURL('/en/products/wet-system/');
  await page.goto('/en/products/silos/');
  await expect(page).toHaveURL('/en/categories/silos/');
});
test('mobile navigation, no overflow and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/home-mobile.png', fullPage: true });
});
test('representative pages have no serious accessibility violations', async ({ page }) => {
  // Walks many pages, so it needs longer than one page's limit on a busy computer.
  test.setTimeout(120000);
  for (const path of [
    '/en/',
    '/en/products/',
    '/en/products/bnb-72-e/',
    '/en/products/wet-system/',
    '/fr/',
    '/en/contact/',
    '/fr/contact/',
    '/fr/produits/',
    '/fr/categories/silos-a-ciment/',
    '/en/categories/cement-bulker/',
  ]) {
    await page.goto(path);
    // Text is briefly faint while the first-visit intro fades out.
    await expect(page.locator('[data-site-loader]')).toBeHidden();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      result.violations,
      `${path}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
    ).toEqual([]);
  }
});
test('preview metadata, source photographs, attribution and desktop screenshot', async ({
  page,
}) => {
  await page.goto('/en/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Français/ })).toHaveAttribute('href', /\/fr\/$/);
  expect(
    await page
      .locator('img')
      .evaluateAll((images) =>
        images
          .filter((image) => image.loading !== 'lazy')
          .every((image) => image.complete && image.naturalWidth > 0),
      ),
  ).toBe(true);
  await page
    .locator('img')
    .evaluateAll((images) => images.forEach((image) => (image.loading = 'eager')));
  await expect
    .poll(() =>
      page
        .locator('img')
        .evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0)),
    )
    .toBe(true);
  // Capture the website after its first-visit introduction, rather than the overlay.
  await expect(page.locator('[data-site-loader]')).toBeHidden();
  await page.screenshot({ path: 'test-results/home-desktop.png', fullPage: true });
  await page.screenshot({ path: 'test-results/preview-desktop.png', fullPage: false });
  await page.goto('/en/products/lpg-bobtail/');
  const photos = page.locator('[data-product-photo]');
  await expect(photos).toHaveCount(3);
  await expect(photos.first()).toHaveAttribute(
    'data-product-photo',
    /\/lpg-bobtail-technicsan\.webp$/,
  );
  await expect(page.locator('[data-product-caption]')).toHaveText(await photos.first().innerText());
  await expect(page.locator('script[type="application/ld+json"]')).not.toContainText(
    '"@type":"Product"',
  );
  await page.goto('/en/products/');
  await expect(page.locator('[data-machine-card]:visible')).toHaveCount(
    await page.locator('[data-machine-card]').count(),
  );
  await page.screenshot({ path: 'test-results/catalogue-desktop.png', fullPage: false });
});
