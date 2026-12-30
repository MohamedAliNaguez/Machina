import { test, expect } from './fixtures';

const families = [
  ['cement-bulker', 'cisternas-de-cemento'],
  ['compressors', 'compresores-para-cisternas-de-cemento'],
  ['silos', 'silos-de-cemento'],
  ['mixers', 'camiones-hormigonera'],
  ['lpg-catalog', 'cisternas-y-tanques-glp'],
  ['fuel-tankers-and-storage', 'cisternas-y-tanques-de-combustible'],
];

test('the language links pair every kind of page in all three languages', async ({ page }) => {
  test.setTimeout(120000);
  for (const [english, french, spanish] of [
    ['/en/', '/fr/', '/es/'],
    ['/en/products/', '/fr/produits/', '/es/productos/'],
    ['/en/guides/', '/fr/guides/', '/es/guias/'],
    ['/en/about/', '/fr/a-propos/', '/es/nosotros/'],
    ['/en/privacy/', '/fr/confidentialite/', '/es/privacidad/'],
    [
      '/en/products/w-type-silobas/',
      '/fr/produits/citerne-a-ciment-type-w/',
      '/es/productos/cisterna-de-cemento-tipo-w/',
    ],
    [
      '/en/guides/cement-silo-capacity-selection-guide/',
      '/fr/guides/capacite-silo-a-ciment-calcul/',
      '/es/guias/capacidad-silo-de-cemento-calculo/',
    ],
  ]) {
    await page.goto(english);
    await page.getByRole('link', { name: /Español/ }).click();
    await expect(page).toHaveURL(new RegExp(`${spanish}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('h1')).toHaveCount(1);
    await page.getByRole('link', { name: /Français/ }).click();
    await expect(page).toHaveURL(new RegExp(`${french}$`));
    await page.getByRole('link', { name: /Español/ }).click();
    await page.getByRole('link', { name: /English/ }).click();
    await expect(page).toHaveURL(new RegExp(`${english}$`));
  }
});

test('a Spanish visitor can go from Home to an enquiry without leaving Spanish', async ({
  page,
}) => {
  await page.goto('/es/');
  for (const [, slug] of families)
    await expect(page.locator(`.pressure-family[href="/es/categorias/${slug}/"]`)).toHaveCount(1);
  await page.locator('.pressure-family[href="/es/categorias/cisternas-de-cemento/"]').click();
  await expect(page).toHaveURL(/\/es\/categorias\/cisternas-de-cemento\/$/);
  await page.locator('[data-id="v-type-silobas"] a').last().click();
  await expect(page).toHaveURL(/\/es\/productos\/cisterna-de-cemento-tipo-v\/$/);
  await page.getByRole('link', { name: 'Solicitar cotización', exact: true }).last().click();
  await expect(page).toHaveURL(/\/es\/contacto\/\?product=v-type-silobas/);
  await expect(page.locator('[data-machine-context]')).toContainText('Cisterna de cemento tipo V');
  for (const path of ['/es/', '/es/productos/cisterna-de-cemento-tipo-v/', '/es/nosotros/']) {
    await page.goto(path);
    expect(
      await page
        .locator('a[href^="/en/"]:not(.languages a), a[href^="/fr/"]:not(.languages a)')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
      path,
    ).toEqual([]);
  }
});

test('a Spanish enquiry is sent as Spanish and names the guide in Spanish', async ({ page }) => {
  await page.goto('/en/contact/?guide=guide-cement-bulker-unloading#sales-enquiry');
  await page.getByRole('link', { name: /Español/ }).click();
  await expect(page).toHaveURL(/\/es\/contacto\/\?guide=guide-cement-bulker-unloading/);
  await expect(page.locator('[data-guide-context]')).toHaveText(/^Guía relacionada: Descarga/);
  await page.goto('/es/contacto/?family=silos&siloCapacity=2000-2500-3000');
  await expect(page.locator('[data-guide-context]')).toHaveText('Familia de equipos: Silos');
  await expect(page.locator('textarea[name="message"]')).toHaveValue(/2500 \/ 3000/);

  const requests: Record<string, string>[] = [];
  await page.route('https://formspree.io/f/testform', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true } });
  });
  await page.route('**/es/contacto/**', async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace('data-delivery="local"', 'data-delivery="formspree"')
      .replace(/action="[^"]*"/, 'action="https://formspree.io/f/testform"');
    await route.fulfill({ response, body });
  });
  await page.goto('/es/contacto/?product=bnb-72-e');
  await expect(page.locator('select[name="phoneCountry"]')).toHaveValue('ES');
  await page.getByRole('button', { name: 'Enviar consulta' }).click();
  await expect(page.getByRole('status')).toHaveText('Revise los campos señalados.');
  await page.getByLabel('Nombre *').fill('Comprador de prueba');
  await page.getByLabel('Correo electrónico', { exact: true }).fill('comprador@example.test');
  await page.getByLabel('Mensaje *').fill('Deseo una cotización para este equipo.');
  await page.getByRole('button', { name: 'Enviar consulta' }).click();
  await expect(page.getByRole('status')).toContainText('Hemos recibido su consulta');
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({
    language: 'es',
    product: 'Compresor eléctrico BNB 72-E',
  });
});

test('Spanish product search matches buyer terms and plain numbers', async ({ page }) => {
  await page.goto('/es/productos/');
  const count = page.locator('[data-results-count]');
  await expect(count).toHaveText(/^\d+ resultados$/);
  const search = page.locator('#machine-search');
  for (const [query, id] of [
    ['hormigonera', 'wet-system'],
    ['cisterna de cemento', 'v-type-silobas'],
    ['camion cisterna', 'lpg-bobtail'],
    ['doble pared', 'double-wall-fuel-storage-tank'],
    ['3000 t', 'silos-2000-2500-3000'],
    ['3.000 t', 'silos-2000-2500-3000'],
  ]) {
    await search.fill(query);
    await expect(page.locator(`[data-id="${id}"]`), query).toBeVisible();
  }
  await page.goto('/es/productos/?category=silos');
  await expect(count).toHaveText('7 resultados');
  for (const language of [/English/, /Français/])
    await expect(page.getByRole('link', { name: language })).toHaveAttribute(
      'href',
      /\?category=silos$/,
    );
});

test('the Spanish calculators and quotation tools answer in Spanish', async ({ page }) => {
  await page.route('https://formspree.io/**', (route) => route.abort());
  await page.goto('/es/guias/capacidad-silo-de-cemento-calculo/');
  await expect(page.locator('.guide-prose figure img')).toHaveCount(3);
  for (const figure of await page.locator('.guide-prose figure img').all())
    await expect(figure).toHaveAttribute('src', /^\/images\/guides\/es\//);
  const planner = page.locator('[data-silo-planner]');
  await planner.locator('[data-silo-example]').click();
  await expect(planner.locator('[data-silo-result] strong')).toHaveText(/^74,1\sm³$/);
  await expect(planner.locator('[data-silo-result]')).toContainText('días de producción');

  await page.goto('/es/guias/descarga-cisterna-de-cemento-compresor/');
  const fleet = page.locator('[data-buyer-tool="fleet"]');
  await fleet.locator('[data-example]').click();
  await expect(fleet.locator('[data-result]')).toContainText(/13\s125\s€\/año/);

  await page.goto('/es/guias/comprar-cisterna-de-cemento-cotizacion/');
  const payload = page.locator('[data-buyer-tool="payload"]');
  await payload.locator('[data-example]').click();
  await expect(payload.locator('[data-result] strong')).toHaveText(/^25,5\st$/);
  const rfq = page.locator('[data-buyer-tool="rfq"]');
  await rfq.locator('[data-rfq-field="destination"]').fill('México');
  await rfq.locator('[data-use-brief]').click();
  await expect(rfq.locator('textarea[name="message"]')).toHaveValue(
    /País \/ lugar de entrega: México/,
  );
  await expect(rfq.locator('input[name="language"]')).toHaveValue('es');
});

test('Spanish pages fit narrow and wide screens', async ({ page }) => {
  test.setTimeout(120000);
  for (const path of [
    '',
    'productos/',
    'guias/',
    'nosotros/',
    'contacto/',
    'privacidad/',
    'productos/cisterna-de-cemento-tipo-w/',
    'productos/hormigonera-via-humeda/',
    'guias/capacidad-silo-de-cemento-calculo/',
    'guias/comprar-cisterna-de-cemento-cotizacion/',
    ...families.map(([, slug]) => `categorias/${slug}/`),
  ]) {
    await page.goto(`/es/${path}`);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth,
          clipped: [...document.querySelectorAll('.home-family-title')].filter(
            (title) => title.scrollWidth > title.clientWidth,
          ).length,
        })),
        `${path} at ${width}px`,
      ).toEqual({ overflow: false, clipped: 0 });
    }
  }
});
