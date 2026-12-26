import { test as playwright } from '@playwright/test';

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
