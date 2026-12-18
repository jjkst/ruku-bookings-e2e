// Seed for the Playwright agents (planner, generator, healer): a signed-in owner on the local stack.
// Not a journey; the journeys come from tests/features via playwright-bdd.
import { test } from '@playwright/test';
import * as dotenv from 'dotenv';
import { pagesOn } from './page-objects/pages';

dotenv.config();

test('seed', async ({ page }) => {
  const { login } = pagesOn(page);
  await login.open();
  await login.fillEmail(process.env.OWNER_EMAIL ?? '');
  await login.fillPassword(process.env.OWNER_PASSWORD ?? '');
  await login.clickSignIn();
  await page.waitForURL('**/features/**');
});
