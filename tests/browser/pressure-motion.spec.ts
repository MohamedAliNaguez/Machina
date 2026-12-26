import { test, expect } from './fixtures';

test('hero waits for the intro, runs once and settles without moving controls', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/en/');
  const artwork = page.locator('[data-pressure-art]');
  const intro = page.locator('[data-site-loader]');
  await expect(intro).toBeHidden({ timeout: 2500 });
  await expect(artwork).toHaveAttribute('data-motion', 'running');
  const actions = page.locator('.pressure-hero-copy .pressure-actions');
  const before = await actions.boundingBox();
  const piston = page.locator('[data-pressure-piston="left"]');
  const initial = await piston.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => piston.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(initial);
  await expect(page.locator('[data-pressure-replay]')).toHaveCount(0);
  await expect(artwork).toHaveAttribute('data-motion', 'settled', { timeout: 6000 });
  expect(await actions.boundingBox()).toEqual(before);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(artwork).toHaveAttribute('data-motion', 'reduced');
  await expect(artwork.locator('img')).toBeVisible();
});

test('the first mobile visit paints the hero without loading the full-screen intro', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/');
  const intro = page.locator('[data-site-loader]');
  await expect(intro).toHaveAttribute('data-result', 'mobile-home');
  await expect(intro).toBeHidden();
  await expect(intro.locator('[data-loader-src][src]')).toHaveCount(0);
  const image = page.locator('[data-pressure-art] img');
  await expect(image).toBeVisible();
  await expect
    .poll(() =>
      image.evaluate((img: HTMLImageElement) =>
        img.currentSrc.startsWith('data:image/avif;base64,'),
      ),
    )
    .toBe(true);
  await expect(page.locator('[data-pressure-art] source:not([type])')).toHaveAttribute(
    'srcset',
    /pressure-lime-framed-440\.webp 440w/,
  );
  await expect(page.locator('[data-pressure-art]')).not.toHaveAttribute('data-motion', 'running');
});

test('reduced motion preserves the artwork and high contrast exposes the heading', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/en/');
  const artwork = page.locator('[data-pressure-art]');
  await expect(artwork).toBeVisible();
  await expect(artwork).not.toHaveAttribute('data-motion', 'running');
  await expect(page.getByRole('button', { name: 'Replay animation' })).toBeHidden();
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Industrial equipment for bulk transport, storage, concrete mixing and pneumatic unloading',
      exact: true,
    }),
  ).toHaveCount(1);
  await expect(page.locator('.pressure-signature')).toHaveText('OUR PRESSURE. YOUR TREASURE.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
  await expect(artwork).toBeHidden();
  await expect(page.locator('.pressure-heading-text')).toBeVisible();
});
