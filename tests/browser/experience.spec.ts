import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://formspree.io/**', (route) => route.abort());
});

test('family pages put the product grid first and share the catalogue card treatment', async ({
  page,
}) => {
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/');
    const href = await page.locator('.pressure-family').nth(1).getAttribute('href');
    await page.goto(href!);
    const first = page.locator('[data-machine-card]').first();
    if (width === 390) expect((await first.boundingBox())!.y).toBeLessThan(900);
    expect(
      await page
        .locator('.family-products')
        .evaluate(
          (e) =>
            e.compareDocumentPosition(document.querySelector('.family-editorial')!) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
    ).toBeTruthy();
    expect(await first.evaluate((e) => getComputedStyle(e).borderRadius)).toBe('8px');
    expect(await first.getByRole('heading').evaluate((e) => getComputedStyle(e).fontFamily)).toContain(
      'Barlow',
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('mobile product enquiry opens the selected form directly and section highlighting follows navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/products/lpg-bulk-storage-tank/');
  await page.locator('.product-section-nav a[href="#specifications"]').click();
  await expect(page.locator('.product-section-nav a[href="#specifications"]')).toHaveAttribute(
    'aria-current',
    'location',
  );
  const bar = page.locator('[data-mobile-quote]');
  await expect(bar).toBeVisible();
  await bar.getByRole('link').click();
  await expect(page.locator('[name="machineId"]')).toHaveValue('lpg-bulk-storage-tank');
  await expect(page.locator('[data-enquiry-heading]')).toBeFocused();
  const productContext = page.locator('[data-machine-context]');
  const contextBottom = await productContext.evaluate(
    (element) => element.getBoundingClientRect().bottom,
  );
  const removeBottom = await productContext
    .locator('button')
    .evaluate((element) => element.getBoundingClientRect().bottom);
  expect(removeBottom).toBeLessThanOrEqual(contextBottom);
  const nextFieldTop = await page
    .getByLabel('Name *', { exact: true })
    .evaluate((element) => element.getBoundingClientRect().top);
  expect(nextFieldTop).toBeGreaterThan(contextBottom);
  const top = await page
    .locator('[data-enquiry-heading]')
    .evaluate((e) => e.getBoundingClientRect().top);
  const header = (await page.locator('.site-header').boundingBox())!.height;
  expect(top).toBeGreaterThanOrEqual(header);
  expect(top).toBeLessThan(header + 100);
  await page.getByRole('link', { name: /Français/ }).click();
  await expect(page.locator('[name="machineId"]')).toHaveValue('lpg-bulk-storage-tank');
  await expect(page.locator('[data-enquiry-heading]')).toBeFocused();
});

test('silo capacity groups use the shared cards and keep capacity-specific quotes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/categories/silos/');
  const grid = page.locator('#silo-capacity-groups');
  const card = grid.locator('[data-machine-card]').first();
  await expect(card).toHaveAttribute('data-id', 'silos-25-30-50');
  expect(
    await grid.evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(' ').length,
    ),
  ).toBe(1);
  expect(
    await card
      .locator('.machine-image')
      .evaluate((element) => getComputedStyle(element).aspectRatio),
  ).toBe('4 / 3');
  const portraits = grid.locator('.machine-card-portrait .machine-image');
  await expect(portraits).toHaveCount(4);
  expect(
    await portraits.evaluateAll((frames) =>
      frames.every((frame) => {
        const bounds = frame.getBoundingClientRect();
        const img = frame.querySelector('img')!;
        return (
          Math.abs(bounds.width / bounds.height - 3 / 4) < 0.003 &&
          getComputedStyle(img).objectFit === 'cover'
        );
      }),
    ),
  ).toBe(true);
  await card.getByRole('link', { name: 'View product', exact: true }).click();
  await page.locator('[data-primary-quote]').click();
  await expect(page.locator('[name="machineId"]')).toHaveValue('silos-25-30-50');
  await expect(page.locator('[name="message"]')).toHaveValue(/25 \/ 30 \/ 50 t/);
});

test('gallery keeps the visible photo and caption if the next image fails, then retries', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/products/lpg-vaporiser/');
  await expect
    .poll(() =>
      page
        .locator('#product-main-image')
        .evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0),
    )
    .toBe(true);
  const photos = JSON.parse(
    (await page.locator('[data-product-gallery]').getAttribute('data-photos'))!,
  );
  expect(photos.length).toBeGreaterThan(1);
  const nextPhoto = new URL(photos[1].src, page.url()).href;
  await page.route(nextPhoto, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.abort();
  });
  await page.locator('[data-gallery-open]').click();
  const view = page.locator('[data-gallery-view]');
  await expect(view).toBeVisible();
  await expect(page.locator('[data-gallery-stage]')).not.toHaveAttribute('aria-busy', 'true');
  await page.locator('[data-gallery-next]').click();
  await expect
    .poll(() => view.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0))
    .toBe(true);
  await expect(page.locator('[data-gallery-retry]')).toBeVisible();
  await expect(view).toHaveAttribute('src', photos[0].src);
  await expect(page.locator('[data-gallery-caption]')).toHaveText(photos[0].label || photos[0].alt);
  await expect(page.locator('[data-gallery-count]')).toHaveText(`1 / ${photos.length}`);
  await expect(page.locator('[data-mobile-quote]')).toBeHidden();
  await page.unroute(nextPhoto);
  await page.locator('[data-gallery-retry]').click();
  await expect(page.locator('[data-gallery-recovery]')).toBeHidden();
  await expect(view).toHaveAttribute('src', photos[1].src);
  await expect(page.locator('[data-gallery-count]')).toHaveText(`2 / ${photos.length}`);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-gallery-open]')).toBeFocused();
});

test('long guides provide tool shortcuts, progress and usable mobile contents without overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/guides/cement-silo-capacity-selection-guide/');
  const shortcut = page.locator('.guide-quick-start a').first();
  await expect(shortcut).toHaveText('Open the silo calculator');
  await shortcut.click();
  await expect(page.locator('[data-silo-planner]')).toBeInViewport();
  const contents = page.locator('[data-mobile-contents]');
  await expect(contents).toBeVisible();
  await contents.click();
  await expect(contents).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.guide-outline nav a').nth(10).click();
  await expect(contents).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.guide-outline nav a').nth(10)).toHaveAttribute(
    'aria-current',
    'location',
  );
  expect(
    await page.locator('[data-reading-progress]').evaluate((e) => getComputedStyle(e).transform),
  ).not.toBe('matrix(0, 0, 0, 1, 0, 0)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
});

test('guide cards use consistent calculated reading times and distinct local covers', async ({
  page,
}) => {
  await page.goto('/en/guides/');
  const minutes = await page.locator('.guide-feature .eyebrow').innerText();
  const href = await page.locator('.guide-feature h2 a').getAttribute('href');
  const images = await page
    .locator('[data-guide-card] img')
    .evaluateAll((es) => es.map((e) => (e as HTMLImageElement).src));
  expect(new Set(images).size).toBe(images.length);
  expect(
    await page.locator('.guide-feature h2').evaluate((e) => getComputedStyle(e).fontFamily),
  ).toContain('Source Sans');
  await page.goto(href!);
  const reading = await page.locator('.guide-reading-time').innerText();
  expect(minutes).toContain(reading.match(/\d+/)![0] + ' min');
});
