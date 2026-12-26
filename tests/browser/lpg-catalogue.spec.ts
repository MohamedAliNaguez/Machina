import { test, expect } from './fixtures';

test('LPG source products have working English routes, reference photos and quote context', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto('/en/categories/lpg-catalog/');
  await expect(
    page.getByRole('navigation', { name: 'LPG applications' }).getByRole('link'),
  ).toHaveText(['Commercial LPG storage tanks', 'Filling', 'Transport', 'Vaporisation']);
  await expect(page.locator('[data-machine-card]')).toHaveCount(7);
  expect(
    await page
      .locator('[data-machine-card]')
      .evaluateAll((cards) => cards.map((card) => card.getAttribute('data-id'))),
  ).toEqual([
    'lpg-bulk-storage-tank',
    'lpg-domestic-tank',
    'lpg-dispenser-skid-system',
    'lpg-scale-skid-system',
    'lpg-semi-trailer',
    'lpg-bobtail',
    'lpg-vaporiser',
  ]);
  await page.getByRole('link', { name: 'Commercial LPG storage tanks' }).click();
  await expect(page).toHaveURL(/#lpg-storage$/);
  await page.getByRole('link', { name: 'Request a bulk LPG tank quote' }).click();
  await expect(page.getByLabel('Product of interest')).toHaveValue('lpg-bulk-storage-tank');
  const singlePhotoProducts = new Set([
    'lpg-dispenser-skid-system',
    'lpg-scale-skid-system',
    'lpg-bulk-storage-tank',
  ]);
  for (const slug of [
    'lpg-dispenser-skid-system',
    'lpg-scale-skid-system',
    'lpg-bulk-storage-tank',
    'lpg-domestic-tank',
    'lpg-vaporiser',
  ]) {
    await page.goto(`/en/products/${slug}/`);
    await expect(page.locator('#specifications table tbody tr').first()).toBeVisible();
    await expect(page.locator('#product-main-image')).toBeVisible();
    if (singlePhotoProducts.has(slug)) {
      await expect(page.locator('[data-product-photo]')).toHaveCount(0);
      await expect(page.locator('[data-product-photo-step]')).toHaveCount(0);
    } else {
      expect(await page.locator('[data-product-photo]').count()).toBeGreaterThan(1);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/products/lpg-domestic-tank/');
  const secondPhoto = page.locator('[data-product-photo]').nth(1);
  const selectedDescription = await secondPhoto.getAttribute('aria-label');
  await secondPhoto.click();
  await expect(page.locator('[data-product-caption]')).toHaveText(selectedDescription!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('[data-primary-quote]').click();
  await expect(page.getByLabel('Product of interest')).toHaveValue('lpg-domestic-tank');
});

test('filling skid pages explain the choice and carry the selected skid into the enquiry', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/categories/lpg-catalog/');
  const filling = page.locator('#lpg-filling');
  await expect(filling).toContainText('through a metered dispenser');
  await expect(filling).toContainText('filled to a target weight');
  await expect(filling.locator('[data-id="lpg-scale-skid-system"] img')).toHaveAttribute(
    'alt',
    /cylinder.*weighing platform/i,
  );
  await expect(filling.getByText('Illustration', { exact: true })).toHaveCount(0);
  await expect(filling.locator('[data-id="lpg-scale-skid-system"] img')).toHaveAttribute(
    'srcset',
    /lpg-cylinder-filling-skid-illustration-640\.webp 640w/,
  );
  await filling
    .getByRole('heading', { name: 'LPG dispenser skid system' })
    .getByRole('link')
    .click();
  await expect(page.locator('.product-key-facts')).toContainText(
    'Autogas dispensing or cylinder filling',
  );
  await page
    .getByRole('link', { name: 'Filling cylinders by weight? View the scale skid' })
    .click();
  await expect(page.locator('.product-key-facts')).toContainText('Cylinder filling');
  await expect(page.locator('#applications')).toContainText('Target cylinders per hour');
  await page.locator('[data-primary-quote]').click();
  await expect(page.getByLabel('Product of interest')).toHaveValue('lpg-scale-skid-system');
  const hint = page.locator('#product-enquiry-hint');
  await expect(hint).toContainText('Cylinder sizes and target fill weights');
  const message = page.getByRole('textbox', { name: 'Message' });
  await message.fill('We have an existing filling line.');
  await page.getByRole('button', { name: 'Remove product' }).click();
  await expect(hint).toBeHidden();
  await expect(message).toHaveValue('We have an existing filling line.');
  await page.getByLabel('Product of interest').selectOption('lpg-bobtail');
  await expect(hint).toContainText('Truck chassis make, model and wheelbase');
});
