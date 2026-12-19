import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import * as dotenv from 'dotenv';

dotenv.config();

const testDir = defineBddConfig({
  features: 'tests/features/**/*.feature',
  steps: ['tests/steps/**/*.ts', 'tests/support/fixtures.ts'],
});

// The journeys create and delete data, so they only ever point at the local stack.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4200';
if (!/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(baseURL)) {
  throw new Error(`BASE_URL must be the local stack, not ${baseURL}`);
}

export default defineConfig({
  testDir,
  workers: 1,                // the journeys share one database
  retries: 0,                // a flaky journey is a finding, not noise
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    headless: process.env.HEADLESS_BROWSER !== 'false',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // The Playwright agents' starting point (tests/seed.spec.ts); run it with --project=seed.
    { name: 'seed', testDir: 'tests', testMatch: /seed\.spec\.ts$/, use: { ...devices['Desktop Chrome'] } },
    // Live-locator validator: every generated locator finds its element on the running app.
    { name: 'validate', testDir: 'tests/validate', use: { ...devices['Desktop Chrome'] } },
  ],
});
