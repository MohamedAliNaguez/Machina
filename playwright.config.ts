import { defineConfig, devices } from '@playwright/test';
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4321';
const safari = /safari\.spec\.ts$/;
export default defineConfig({
  testDir: './tests/browser',
  // Releases run while the computer is in use. Page scripts can then start seconds late, so wait longer.
  timeout: 60000,
  expect: { timeout: 15000 },
  use: { baseURL },
  projects: [
    {
      name: 'chromium',
      testIgnore: safari,
      use: {
        viewport: { width: 1440, height: 1000 },
        launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined },
      },
    },
    // Safari's engine on an iPhone screen, for the key pages and the quotation form.
    { name: 'safari', testMatch: safari, use: devices['iPhone 15'] },
  ],
  webServer: {
    command: `npm run dev -- --port ${new URL(baseURL).port || '4321'} --ignore-lock`,
    url: `${baseURL}/en/`,
    env: { SANITY_PIN_PUBLISHED_CONTENT: 'true' },
    reuseExistingServer: true,
    // Readiness waits for Astro's first rendered page, including the published CMS snapshot.
    timeout: 120000,
  },
  workers: 1,
  reporter: 'list',
});
