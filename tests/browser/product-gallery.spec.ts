import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

test('enlarged product gallery slides, wraps and returns to the selected product photo', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/products/v-type-silobas/');
  const photoCount = await page.locator('[data-product-photo]').count();
  expect(photoCount).toBeGreaterThan(2);
  await page.getByRole('button', { name: 'Side profile', exact: true }).click();
  const opener = page.getByRole('link', { name: /Enlarge image$/ });
  const main = page.locator('#product-main-image');
  const stagePhoto = await main.getAttribute('src');
  const fullPhoto = await opener.getAttribute('href');
  if (fullPhoto?.startsWith('https://cdn.sanity.io/images/')) {
    expect(await main.getAttribute('srcset')).toContain('640w');
    expect(new URL(stagePhoto!).searchParams.get('w')).toBe('960');
  }
  const url = page.url();
  await opener.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`2 / ${photoCount}`);
  await dialog.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(dialog).toHaveAttribute('data-zoomed', 'true');
  const canvas = await dialog.locator('[data-gallery-stage]').boundingBox();
  const startingTransform = await dialog
    .locator('[data-gallery-view]')
    .evaluate((image) => image.style.transform);
  await page.mouse.move(canvas!.x + canvas!.width / 2, canvas!.y + canvas!.height / 2);
  await page.mouse.down();
  await page.mouse.move(canvas!.x + canvas!.width / 2 + 70, canvas!.y + canvas!.height / 2 + 35, {
    steps: 5,
  });
  await page.mouse.up();
  expect(
    await dialog.locator('[data-gallery-view]').evaluate((image) => image.style.transform),
  ).not.toBe(startingTransform);
  await dialog.getByRole('button', { name: 'Fit image', exact: true }).click();
  await expect(dialog).not.toHaveAttribute('data-zoomed', 'true');
  await expect(dialog.locator('[data-gallery-view]')).toHaveAttribute('src', fullPhoto!);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`1 / ${photoCount}`);
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`${photoCount} / ${photoCount}`);
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`1 / ${photoCount}`);
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`2 / ${photoCount}`);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.screenshot({ path: 'test-results/product-lightbox-desktop.png' });
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
  await expect(main).toHaveAttribute('src', stagePhoto!);
  expect(page.url()).toBe(url);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});

test('Mobile gallery supports swiping, thumbnails and closing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/products/v-type-silobas/');
  const photoCount = await page.locator('[data-product-photo]').count();
  expect(photoCount).toBeGreaterThan(2);
  await expect(page.locator('[data-mobile-quote] a')).toBeInViewport();
  await expect(page.locator('[data-mobile-quote] a')).toHaveAttribute(
    'href',
    (await page.locator('[data-primary-quote]').getAttribute('href')) ?? '',
  );
  await expect(page.getByRole('link', { name: 'Compare with the W-type' })).toHaveAttribute(
    'href',
    '/en/products/w-type-silobas/',
  );
  await page.getByRole('button', { name: 'Previous photograph', exact: true }).click();
  await expect(page.locator('[data-product-photo-count]')).toHaveText(
    `${photoCount} / ${photoCount}`,
  );
  await page.getByRole('button', { name: 'Next photograph', exact: true }).click();
  await expect(page.locator('[data-product-photo-count]')).toHaveText(`1 / ${photoCount}`);
  await page.getByRole('link', { name: /Enlarge image$/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`1 / ${photoCount}`);
  await expect(dialog.locator('[data-gallery-outgoing]')).toBeHidden();
  const stage = dialog.locator('[data-gallery-stage]');
  await stage.dispatchEvent('pointerdown', {
    pointerType: 'touch',
    isPrimary: true,
    clientX: 300,
    clientY: 350,
  });
  await stage.dispatchEvent('pointerup', {
    pointerType: 'touch',
    isPrimary: true,
    clientX: 90,
    clientY: 355,
  });
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`2 / ${photoCount}`);
  await dialog.getByRole('button', { name: 'Front angle', exact: true }).click();
  await expect(dialog.locator('[data-gallery-count]')).toHaveText(`1 / ${photoCount}`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/product-lightbox-mobile.png' });
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog).not.toBeVisible();
});

test('gallery controls wait for their script instead of losing early clicks', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/product-gallery\.ts/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/en/products/v-type-silobas/', { waitUntil: 'commit' });
  const next = page.getByRole('button', { name: 'Next photograph', exact: true });
  const controls = page.locator(
    '[data-product-photo], [data-product-photo-step], [data-product-show-all]',
  );
  await expect(next).toBeDisabled();
  const total = await controls.count();
  await expect(page.locator('[data-product-photo]').last()).toBeDisabled();
  release();
  await next.click();
  await expect(page.locator('[data-product-photo-count]')).toHaveText(/^2 \/ /);
  expect(await controls.and(page.locator(':enabled')).count()).toBe(total);
});

test('illustrative photos have a text disclosure without an icon', async ({ page }) => {
  await page.goto('/en/products/v-type-silobas/');
  const notice = page.locator('[data-image-notice]').first();
  const photos = await page
    .locator('[data-product-gallery]')
    .evaluate((dialog: HTMLElement) =>
      JSON.parse(dialog.dataset.photos!).map((photo: { illustrative: boolean }) =>
        Boolean(photo.illustrative),
      ),
    );
  expect(new Set(photos).size).toBe(2);
  const buttons = page.locator('[data-product-photo]');
  await expect(buttons.first()).toBeEnabled();
  for (const [index, illustrative] of photos.entries()) {
    await buttons.nth(index).click();
    await expect(notice).toBeVisible({ visible: illustrative });
  }
  await buttons.nth(photos.indexOf(true)).click();
  await expect(notice).toContainText('The equipment supplied may look different.');
  await expect(page.locator('.card-image-notice, [data-image-notice] svg')).toHaveCount(0);
  await expect(page.locator('#product-lightbox')).not.toBeVisible();
});
