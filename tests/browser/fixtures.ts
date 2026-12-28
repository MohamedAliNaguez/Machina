import { test as playwright, type Page } from '@playwright/test';

export { expect, type Page } from '@playwright/test';

export const test = playwright.extend<{
  forceCloudflareAnalyticsBlock: boolean;
  preventCloudflareAnalytics: void;
}>({
  forceCloudflareAnalyticsBlock: [false, { option: true }],
  preventCloudflareAnalytics: [
    async ({ baseURL, context, forceCloudflareAnalyticsBlock }, use) => {
      const hostname = baseURL ? new URL(baseURL).hostname : '';
      if (
        !forceCloudflareAnalyticsBlock &&
        ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
      ) {
        await use();
        return;
      }
      // Keep browser-suite runs out of Cloudflare Web Analytics, including runs against production.
      await context.route(
        (url) =>
          (url.hostname === 'static.cloudflareinsights.com' &&
            /^\/beacon\.min\.js(?:\/|$)/.test(url.pathname)) ||
          /^\/cdn-cgi\/rum\/?$/.test(url.pathname),
        (route) => route.abort('blockedbyclient'),
      );
      await use();
    },
    { auto: true },
  ],
});

/** Open the quotation form in hosted delivery mode without contacting the real sales inbox. */
export async function hostedForm(page: Page, language: 'en' | 'fr') {
  await page.route(`**/${language}/contact/**`, async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace('data-delivery="local"', 'data-delivery="formspree"')
      .replace(/action="[^"]*"/, 'action="https://formspree.io/f/testform"');
    await route.fulfill({ response, body });
  });
  await page.goto(`/${language}/contact/?product=v-type-silobas`);
}
