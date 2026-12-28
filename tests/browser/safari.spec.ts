import { test, expect, hostedForm } from './fixtures';

// Runs in WebKit, the engine of Safari and of every iPhone browser. See the project in playwright.config.ts.
const pages = [
  '/en/',
  '/en/products/',
  '/en/categories/cement-bulker/',
  '/en/products/v-type-silobas/',
  '/en/guides/cement-bulker-unloading-compressor-selection/',
  '/en/contact/',
  '/fr/',
  '/fr/produits/',
  '/fr/categories/citernes-reservoirs-gpl/',
  '/fr/produits/citerne-a-ciment-type-v/',
  '/fr/guides/depotage-citerne-ciment-choix-compresseur/',
  '/fr/contact/',
];

test.beforeEach(async ({ page, browserName }) => {
  expect(browserName).toBe('webkit');
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const path of pages)
  test(`${path} works on an iPhone`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    // Pictures load as the visitor scrolls, so visit each one that is displayed.
    for (const image of await page.locator('main img:visible').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
        .toBeGreaterThan(0);
    }
    expect(errors).toEqual([]);
  });

test('the menu opens by touch and changes language', async ({ page }) => {
  await page.goto('/en/categories/silos/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.tap();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('link', { name: /Français/ }).tap();
  await expect(page).toHaveURL(/\/fr\/categories\/silos-a-ciment\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('product photos change by touch and the product reaches the quotation form', async ({
  page,
}) => {
  await page.goto('/en/products/v-type-silobas/');
  const count = page.locator('[data-product-photo-count]');
  await expect(count).toHaveText(/^1 \/ /);
  await page.locator('[data-product-photo-step="1"]').tap();
  await expect(count).toHaveText(/^2 \/ /);
  await page.locator('[data-primary-quote]').tap();
  await expect(page).toHaveURL(/\/en\/contact\//);
  await expect(page.locator('[data-context-model]')).toHaveText('V-type cement bulker');
  await expect(page.locator('#enquiry-machine')).toHaveValue('v-type-silobas');
});

test('the quotation form validates and sends once', async ({ page }) => {
  const requests: Record<string, string>[] = [];
  await page.route('https://formspree.io/f/testform', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true } });
  });
  await hostedForm(page, 'en');
  const send = page.getByRole('button', { name: 'Send enquiry' });
  await send.tap();
  await expect(page.locator('[aria-invalid="true"]').first()).toBeFocused();
  expect(requests).toHaveLength(0);
  await page.getByLabel('Name *').fill('Website integration test');
  await page.getByLabel('Email', { exact: true }).fill('buyer@example.test');
  await page.getByLabel('Message *').fill('Please provide the available product configurations.');
  await send.tap();
  await expect(page.getByRole('status')).toContainText('Your enquiry has been received');
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({ machineId: 'v-type-silobas', language: 'en' });
  expect(requests[0].product).toBe('V-type cement bulker');
});

test('a failed French quotation request keeps its details and can be sent again', async ({
  page,
}) => {
  const requests: Record<string, string>[] = [];
  await page.route('https://formspree.io/f/testform', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      status: requests.length === 1 ? 429 : 200,
      json: requests.length === 1 ? { error: 'limit' } : { ok: true },
    });
  });
  await hostedForm(page, 'fr');
  await page.getByLabel('Nom *').fill('Acheteur de test');
  await page.getByLabel('Téléphone', { exact: true }).fill('+44 20 7946 0958');
  await page.getByLabel('Message *').fill('Je souhaite obtenir des renseignements.');
  await expect(page.getByLabel('Indicatif téléphonique')).toHaveValue('GB');
  const send = page.getByRole('button', { name: 'Envoyer la demande' });
  await send.tap();
  await expect(page.getByRole('status')).toContainText('Trop de tentatives');
  await expect(page.getByLabel('Nom *')).toHaveValue('Acheteur de test');
  await send.tap();
  await expect(page.getByRole('status')).toContainText('Votre demande a bien été reçue');
  expect(requests).toHaveLength(2);
  expect(requests[1]).toMatchObject({ language: 'fr', phone: '+442079460958' });
  expect(requests[1].reference).toBe(requests[0].reference);
});
