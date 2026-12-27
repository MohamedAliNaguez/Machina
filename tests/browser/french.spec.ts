import { test, expect } from './fixtures';

const families = [
  ['cement-bulker', 'Citernes pour ciment en vrac', 'citernes-a-ciment'],
  ['compressors', 'Compresseurs', 'compresseurs-citerne-ciment'],
  ['silos', 'Silos', 'silos-a-ciment'],
  ['mixers', 'Camions malaxeurs à béton', 'camions-malaxeurs-beton'],
  ['lpg-catalog', 'Équipements pour GPL', 'citernes-reservoirs-gpl'],
  [
    'fuel-tankers-and-storage',
    'Citernes routières et cuves à carburant',
    'citernes-cuves-carburant',
  ],
];

test('French Home shows a photo and a French page link for all six families', async ({ page }) => {
  await page.goto('/fr/');
  const cards = page.locator('.pressure-family');
  await expect(cards.locator('h3')).toHaveText(families.map(([, name]) => name));
  await expect(page.getByText(/en anglais/)).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Voir tous les produits' })).toHaveAttribute(
    'href',
    '/fr/produits/',
  );
  for (const [, name, slug] of families) {
    const card = page.locator('.pressure-family').filter({ hasText: name });
    await expect(card).toHaveAttribute('href', `/fr/categories/${slug}/`);
    const photo = card.locator('img');
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.locator('[data-loader-status]')).toHaveText(/^Six familles d’équipements/);
  await expect(page.locator('.steel-loader-note')).toContainText('Malaxeurs / Silos / Carburant');

  // Longer French names must not widen the page or spill out of their cards.
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        clipped: [...document.querySelectorAll('.home-family-title')].filter(
          (title) => title.scrollWidth > title.clientWidth,
        ).length,
      })),
      `at ${width}px`,
    ).toEqual({ overflow: false, clipped: 0 });
  }
  await cards.first().click();
  await expect(page).toHaveURL(/\/fr\/categories\/citernes-a-ciment\/$/);
});

test('French enquiries name the guide or family in French', async ({ page }) => {
  // Follow the language link, as a visitor arriving from an English enquiry would.
  await page.goto('/en/contact/?guide=guide-cement-bulker-unloading#sales-enquiry');
  const context = page.locator('[data-guide-context]');
  await expect(context).toHaveText(/^Related guide: Cement Bulker Unloading/);
  await page.getByRole('link', { name: /Français/ }).click();
  await expect(page).toHaveURL(/\/fr\/contact\/\?guide=guide-cement-bulker-unloading/);
  await expect(context).toHaveText(/^Guide associé\s: Déchargement des citernes à ciment/);

  for (const [id, name] of [
    ['mixers', 'Camions malaxeurs à béton'],
    ['fuel-tankers-and-storage', 'Citernes routières et cuves à carburant'],
  ]) {
    await page.goto(`/fr/contact/?family=${id}#sales-enquiry`);
    await expect(context).toHaveText(new RegExp(`^Famille d’équipements\\s: ${name}$`));
  }
  await page.goto('/en/contact/?family=mixers#sales-enquiry');
  await expect(context).toHaveText('Product family: Mixers');
});

test('a guide without a French title shows its family and still reaches sales', async ({
  page,
}) => {
  await page.route('**/fr/contact/**', async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(/Déchargement des citernes à ciment[^&]*/, '')
      .replace('data-delivery="local"', 'data-delivery="formspree"')
      .replace(/action="[^"]*"/, 'action="https://formspree.io/f/testform"');
    await route.fulfill({ response, body });
  });
  const requests: Record<string, string>[] = [];
  await page.route('https://formspree.io/f/testform', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto('/fr/contact/?guide=guide-cement-bulker-unloading');
  await expect(page.locator('[data-guide-context]')).toHaveText(
    /^Famille d’équipements\s: Citernes pour ciment en vrac$/,
  );
  await page.getByLabel('Nom *').fill('Acheteur de test');
  await page.getByLabel('E-mail', { exact: true }).fill('acheteur@example.test');
  await page.getByLabel('Message *').fill('Je souhaite obtenir des renseignements.');
  await page.getByRole('button', { name: 'Envoyer la demande' }).click();
  await expect(page.getByRole('status')).toContainText('Votre demande a bien été reçue');
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({
    guide: 'guide-cement-bulker-unloading',
    product_family: 'cement-bulker',
  });
});

test('removing a product keeps keyboard focus in the French form', async ({ page }) => {
  await page.goto('/fr/contact/?product=v-type-silobas');
  await page.getByRole('button', { name: 'Retirer le produit' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-machine-context]')).toBeHidden();
  await expect(page.locator('[data-enquiry-heading]')).toBeFocused();
  await expect(page).not.toHaveURL(/product=/);
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Nom *')).toBeFocused();

  await page.goto('/en/contact/?product=v-type-silobas');
  await page.getByRole('button', { name: 'Remove product', exact: true }).press('Enter');
  await expect(page.getByLabel('Product of interest')).toBeFocused();
});

test('the language link pairs every family page and the products list', async ({ page }) => {
  for (const [english, french] of [
    ['/en/products/', '/fr/produits/'],
    ...families.map(([id, , slug]) => [`/en/categories/${id}/`, `/fr/categories/${slug}/`]),
  ]) {
    await page.goto(english);
    await page.getByRole('link', { name: /Français/ }).click();
    await expect(page).toHaveURL(new RegExp(`${french}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
    await page.getByRole('link', { name: /English/ }).click();
    await expect(page).toHaveURL(new RegExp(`${english}$`));
  }
});

test('French family pages lead to English product pages and a French enquiry', async ({ page }) => {
  await page.goto('/fr/categories/citernes-a-ciment/');
  const card = page.locator('[data-id="v-type-silobas"]');
  await expect(card.getByRole('link', { name: 'Voir le produit (en anglais)' })).toHaveAttribute(
    'href',
    '/en/products/v-type-silobas/',
  );
  await expect(card.locator('a').first()).toHaveAttribute('hreflang', 'en');
  await page.getByRole('link', { name: 'Comparer les compresseurs' }).click();
  await expect(page).toHaveURL(/\/fr\/categories\/compresseurs-citerne-ciment\/$/);
  await page.locator('.family-questions').getByRole('link', { name: 'Demander un devis' }).click();
  await expect(page).toHaveURL(/\/fr\/contact\/\?family=compressors#sales-enquiry$/);
});

test('French product search matches buyer terms and grouped numbers', async ({ page }) => {
  await page.goto('/fr/produits/');
  const count = page.locator('[data-results-count]');
  await expect(count).toHaveText(/^\d+ résultats$/);
  const search = page.getByLabel('Rechercher un produit ou une famille');
  for (const [query, id] of [
    ['toupie', 'wet-system'],
    ['silo à ciment 2000', ''],
    ['3000 t', 'silos-2000-2500-3000'],
    ['bobtail', 'lpg-bobtail'],
    ['double paroi', 'double-wall-fuel-storage-tank'],
  ]) {
    await search.fill(query);
    if (id) await expect(page.locator(`[data-id="${id}"]`)).toBeVisible();
    else await expect(page.getByText('Aucun produit ne correspond à ces filtres')).toBeVisible();
  }
  await search.fill('BNB 72-E');
  await expect(count).toHaveText(/^\d+ résultats?$/);
  await page.goto('/fr/produits/?category=silos');
  await expect(count).toHaveText('7 résultats');
});

test('French family pages and products list fit narrow and wide screens', async ({ page }) => {
  for (const path of ['produits', ...families.map(([, , slug]) => `categories/${slug}`)]) {
    await page.goto(`/fr/${path}/`);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        `${path} at ${width}px`,
      ).toBe(false);
    }
  }
});
