import { test, expect } from './fixtures';

test.use({ forceCloudflareAnalyticsBlock: true });

test('automated browser visits block Cloudflare Web Analytics', async ({ page }) => {
  await page.goto('/en/');

  for (const endpoint of [
    'https://static.cloudflareinsights.com/beacon.min.js',
    '/cdn-cgi/rum',
    'https://cloudflareinsights.com/cdn-cgi/rum',
  ]) {
    const url = new URL(endpoint, page.url()).href;
    const blocked = page.waitForEvent('requestfailed', (request) => request.url() === url);
    await page.evaluate((target) => fetch(target, { mode: 'no-cors' }).catch(() => {}), url);
    expect((await blocked).failure()?.errorText).toContain('ERR_BLOCKED_BY_CLIENT');
  }
});
