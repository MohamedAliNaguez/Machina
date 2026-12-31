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

test('the first French homepage click reaches the catalogue during the intro', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/fr/', { waitUntil: 'domcontentloaded' });
  const intro = page.locator('[data-site-loader]');
  const explore = page.locator('.pressure-actions a[href="#product-types-heading"]');
  await expect(intro).toHaveAttribute('data-state', 'loading');

  const target = await explore.boundingBox();
  expect(target).not.toBeNull();
  await page.mouse.click(target!.x + target!.width / 2, target!.y + target!.height / 2);

  await expect(page).toHaveURL(/#product-types-heading$/);
  await expect(intro).toHaveAttribute('data-result', 'interaction');
  await expect(intro).toBeHidden();
  await expect(page.locator('[data-pressure-art]')).not.toHaveAttribute('data-motion', 'running');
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

test('removing a product keeps keyboard focus in the form', async ({ page }) => {
  for (const [path, button, chooser] of [
    ['/fr/contact/', 'Retirer le produit', 'Produit recherché'],
    ['/en/contact/', 'Remove product', 'Product of interest'],
  ]) {
    await page.goto(`${path}?product=v-type-silobas`);
    await page.getByRole('button', { name: button, exact: true }).press('Enter');
    await expect(page.locator('[data-machine-context]')).toBeHidden();
    await expect(page).not.toHaveURL(/product=/);
    await expect(page.getByLabel(chooser)).toBeFocused();
  }
});

test('the language link pairs every kind of page', async ({ page }) => {
  // Walks many pages, so it needs longer than one page's limit on a busy computer.
  test.setTimeout(120000);
  for (const [english, french] of [
    ['/en/', '/fr/'],
    ['/en/products/', '/fr/produits/'],
    ['/en/guides/', '/fr/guides/'],
    ['/en/about/', '/fr/a-propos/'],
    ['/en/privacy/', '/fr/confidentialite/'],
    ['/en/products/w-type-silobas/', '/fr/produits/citerne-a-ciment-type-w/'],
    ['/en/guides/cement-bulker-quotation-checklist/', '/fr/guides/acheter-citerne-a-ciment-devis/'],
    [
      '/en/guides/cement-silo-capacity-selection-guide/',
      '/fr/guides/capacite-silo-a-ciment-calcul/',
    ],
    ...families.map(([id, , slug]) => [`/en/categories/${id}/`, `/fr/categories/${slug}/`]),
  ]) {
    await page.goto(english);
    await page.getByRole('link', { name: /Français/ }).click();
    await expect(page).toHaveURL(new RegExp(`${french}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('h1')).toHaveCount(1);
    await page.getByRole('link', { name: /English/ }).click();
    await expect(page).toHaveURL(new RegExp(`${english}$`));
  }
});

test('a French visitor can go from Home to an enquiry without leaving French', async ({ page }) => {
  await page.goto('/fr/categories/citernes-a-ciment/');
  const card = page.locator('[data-id="v-type-silobas"]');
  await expect(card.locator('a[hreflang="en"]')).toHaveCount(0);
  await card.getByRole('link', { name: 'Voir le produit' }).click();
  await expect(page).toHaveURL(/\/fr\/produits\/citerne-a-ciment-type-v\/$/);
  await page.getByRole('link', { name: 'Demander un devis', exact: true }).last().click();
  await expect(page).toHaveURL(/\/fr\/contact\/\?product=v-type-silobas/);
  await expect(page.locator('[data-machine-context]')).toContainText('Citerne à ciment type V');
  // Only the switch back to English may lead to an English page.
  for (const path of ['/fr/', '/fr/produits/citerne-a-ciment-type-v/', '/fr/a-propos/']) {
    await page.goto(path);
    expect(
      await page
        .locator('a[href^="/en/"]:not(.languages a)')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
      path,
    ).toEqual([]);
  }
});

test('the French product gallery and page controls speak French', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/fr/produits/citerne-a-ciment-type-v/');
  await page.getByRole('button', { name: 'Vue de profil', exact: true }).click();
  await page.getByRole('link', { name: /Agrandir l’image$/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[data-gallery-count]')).toHaveText('2 / 13');
  await dialog.getByRole('button', { name: 'Agrandir', exact: true }).click();
  await expect(dialog).toHaveAttribute('data-zoomed', 'true');
  await dialog.getByRole('button', { name: 'Suivant', exact: true }).click();
  await expect(dialog.locator('[data-gallery-count]')).toHaveText('3 / 13');
  await dialog.getByRole('button', { name: 'Fermer', exact: true }).click();
  await expect(dialog).toBeHidden();
});

test('the French silo calculator and quotation tools answer in French', async ({ page }) => {
  await page.goto('/fr/guides/capacite-silo-a-ciment-calcul/');
  await expect(page.locator('.guide-prose figure img')).toHaveCount(3);
  for (const figure of await page.locator('.guide-prose figure img').all())
    await expect(figure).toHaveAttribute('src', /^\/images\/guides\/fr\//);
  const planner = page.locator('[data-silo-planner]');
  await planner.locator('[data-silo-example]').click();
  await expect(planner.locator('[data-silo-result] strong')).toHaveText(/^74,1\sm³$/);
  await expect(planner.locator('[data-silo-result]')).toContainText('jours de production');

  await page.route('https://formspree.io/**', (route) => route.abort());
  await page.goto('/fr/guides/acheter-citerne-a-ciment-devis/');
  const payload = page.locator('[data-buyer-tool="payload"]');
  await payload.locator('[data-example]').click();
  await expect(payload.locator('[data-result] strong')).toHaveText(/^25,5\st$/);
  const rfq = page.locator('[data-buyer-tool="rfq"]');
  await rfq.locator('[data-rfq-field="destination"]').fill('Maroc');
  await rfq.locator('[data-use-brief]').click();
  await expect(rfq.locator('textarea[name="message"]')).toHaveValue(
    /Pays \/ lieu de livraison.*Maroc/,
  );
  await expect(rfq.locator('form')).toHaveAttribute('data-locale', 'fr');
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

test('French pages fit narrow and wide screens', async ({ page }) => {
  for (const path of [
    'produits',
    'guides',
    'a-propos',
    'confidentialite',
    'produits/citerne-a-ciment-type-w',
    'produits/camion-malaxeur-beton-voie-humide',
    'guides/capacite-silo-a-ciment-calcul',
    'guides/acheter-citerne-a-ciment-devis',
    ...families.map(([, , slug]) => `categories/${slug}`),
  ]) {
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
