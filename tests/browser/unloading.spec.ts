import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
const path = '/en/guides/cement-bulker-unloading-compressor-selection/';

test('published unloading guide preserves figures, structure, working links and review-only indexing', async ({
  page,
}) => {
  await page.goto(path);
  await expect(page.locator('h1')).toHaveText(
    'Cement Bulker Unloading: Compressor Selection, Discharge Performance & Operating Costs',
  );
  await expect(page.locator('.guide-section')).toHaveCount(14);
  await expect(page.locator('.guide-prose figure')).toHaveCount(3);
  await expect(page.locator('.guide-prose table')).toHaveCount(9);
  await expect(page.locator('#article-section-12 h3')).toHaveCount(8);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await page.locator('link[rel="alternate"][hreflang="tr"]').count()).toBe(0);
  for (const image of await page.locator('.guide-prose figure img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    await expect(image).toHaveAttribute('alt', /.+/);
  }
  for (const link of await page
    .locator('.guide-resource-links a, .guide-related-reading a')
    .all()) {
    const response = await page.request.get((await link.getAttribute('href'))!);
    expect(response.status()).toBe(200);
  }
  await page.goto('/en/guides/');
  await expect(page.locator(`a[href="${path}"]`).first()).toBeVisible();
  await page.goto('/en/guides/cement-bulker-quotation-checklist/');
  await expect(page.locator(`.guide-related-reading a[href="${path}"]`)).toBeVisible();
});

test('unloading and fleet calculators reproduce the article and handle invalid scenarios', async ({
  page,
}) => {
  await page.goto(path);
  const time = page.locator('[data-buyer-tool="unloading"]');
  await time.getByRole('button', { name: 'Load calculation inputs' }).click();
  await expect(time.locator('[data-result]')).toHaveText('Assumed total time: 52.5 min');
  const fleet = page.locator('[data-buyer-tool="fleet"]');
  await fleet.getByRole('button', { name: 'Load the article example' }).click();
  await expect(fleet.locator('[data-result] strong')).toHaveText('750 h');
  await expect(fleet.locator('[data-result]')).toContainText('€13,125/year');
  await expect(fleet.locator('[data-result]')).toContainText('18.29 months');
  await fleet.locator('[name="target"]').fill('80');
  await expect(fleet.locator('[data-result]')).toContainText('cannot exceed');
  await fleet.locator('[name="target"]').fill('45');
  await fleet.locator('[name="recoverable"]').fill('0');
  await expect(fleet.locator('[data-result]')).toContainText('not calculable');
  await fleet.locator('[name="vehicles"]').fill('');
  await expect(fleet.locator('[data-result]')).toHaveText('Enter all values to calculate.');
});

test('mobile guide stays within the viewport and passes automated accessibility checks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  await expect(page.locator('.guide-outline')).not.toHaveAttribute('open');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page
    .locator('[data-site-loader]')
    .evaluateAll((nodes) => nodes.forEach((node) => node.remove()));
  const issues = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    issues.violations.map((issue) => ({
      id: issue.id,
      nodes: issue.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});

test('the French guide pairs with English, stays in French and reaches a French enquiry', async ({
  page,
}) => {
  const french = '/fr/guides/depotage-citerne-ciment-choix-compresseur/';
  await page.goto(path);
  await page.getByRole('link', { name: /Français/ }).click();
  await expect(page).toHaveURL(new RegExp(`${french}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page).toHaveTitle(
    'Dépotage du ciment\u00a0: quel compresseur choisir\u00a0? | TECHNICSAN',
  );
  await expect(page.locator('h1')).toHaveText(/^Déchargement des citernes à ciment/);
  await expect(page.locator('.guide-section')).toHaveCount(14);
  await expect(page.locator('.guide-prose table')).toHaveCount(9);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const figures = page.locator('.guide-prose figure img');
  await expect(figures).toHaveCount(3);
  for (const figure of await figures.all()) {
    await figure.scrollIntoViewIfNeeded();
    await expect(figure).toHaveAttribute('src', /^\/images\/guides\/fr\//);
    await expect
      .poll(() => figure.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  }
  expect(
    (await page.locator('main').innerText()).match(/\b(the|and|with|your|for|minutes to)\b/gi),
  ).toBeNull();
  const links = page.locator('.guide-resource-links a, .guide-related-reading a');
  await expect(links).toHaveCount(6);
  for (const link of await links.all()) {
    const href = (await link.getAttribute('href'))!;
    expect((await page.request.get(href)).status(), href).toBe(200);
    if (href.startsWith('/en/')) {
      await expect(link).toHaveAttribute('hreflang', 'en');
      await expect(link).toContainText('(en anglais)');
    }
  }
  await page.getByRole('link', { name: 'Parler de votre projet' }).click();
  await expect(page).toHaveURL(/\/fr\/contact\/\?guide=guide-cement-bulker-unloading/);
  await expect(page.locator('[data-guide-context]')).toHaveText(/^Guide associé\s: Déchargement/);

  for (const family of ['citernes-a-ciment', 'compresseurs-citerne-ciment']) {
    await page.goto(`/fr/categories/${family}/`);
    const link = page.getByRole('link', { name: /^Guide du dépotage des citernes à ciment/ });
    await expect(link).toHaveAttribute('href', french);
    await expect(link).not.toContainText('en anglais');
  }
});

test('the French calculators use French text, numbers and messages', async ({ page }) => {
  await page.goto('/fr/guides/depotage-citerne-ciment-choix-compresseur/');
  const time = page.locator('[data-buyer-tool="unloading"]');
  await time.getByRole('button', { name: 'Charger l’exemple du guide' }).click();
  await expect(time.locator('[data-result]')).toHaveText(
    /^Temps d’immobilisation total estimé\s: 52,5\smin$/,
  );
  const fleet = page.locator('[data-buyer-tool="fleet"]');
  const result = fleet.locator('[data-result]');
  await fleet.getByRole('button', { name: 'Charger l’exemple du guide' }).click();
  await expect(result.locator('strong')).toHaveText(/^750\sh$/);
  await expect(result).toContainText(/13\s125\s€\/an/);
  await expect(result).toContainText(/18,29\smois/);
  await fleet.locator('[name="target"]').fill('80');
  await expect(result).toContainText('ne peut pas dépasser');
  await fleet.locator('[name="target"]').fill('45');
  await fleet.locator('[name="recoverable"]').fill('0');
  await expect(result).toContainText('calcul impossible');
  await fleet.locator('[name="recoverable"]').fill('-1');
  await expect(result).toContainText('Vérifiez les valeurs');
  await fleet.locator('[name="vehicles"]').fill('');
  await expect(result).toHaveText('Saisissez toutes les valeurs pour lancer le calcul.');
});

test('the French guide fits narrow screens and passes automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/fr/guides/depotage-citerne-ciment-choix-compresseur/');
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `at ${width}px`,
    ).toBe(true);
  }
  await page
    .locator('[data-site-loader]')
    .evaluateAll((nodes) => nodes.forEach((node) => node.remove()));
  const issues = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(issues.violations.map((issue) => issue.id)).toEqual([]);
});
