// Live-locator validator: does every locator in the generated page objects find what it should
// on the running app? Run: npx playwright test --project=validate
//
// Written once per app. The page objects stay generated; this file only knows how to put each
// screen into the states where its elements appear (register mode, editing, with data, …).
//
// - A single element (field, button, tab, link) must match exactly one element.
// - A list (an option grid, the cards, the toasts) must match at least one.
// - Every locator must be checked in at least one state, so nothing goes unvalidated.
// The result is also written to test-results/locator-report.md.
import { test, expect, Locator, Page, request } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import { pagesOn, Pages } from '../page-objects/pages';
import { Actors, API_URL, OWNER_EMAIL, OWNER_PASSWORD, SERVICE, removeTestData, requireOwnerLogin } from '../support/actors';
import { addDays, toDate, toInput, toSlot } from '../support/booking-text';

dotenv.config();

type PageName = keyof Pages;
interface Check { page: PageName; locator: string; state: string; count: number; kind: 'single' | 'list'; ok: boolean }

const DAY = toDate('15 Jan');
const NOTE = 'locator validator booking';

/** The locator getters a generated page object defines, e.g. contactNameField, servicesOptions. */
function locatorsOf(pageObject: object): string[] {
  return Object.entries(Object.getOwnPropertyDescriptors(Object.getPrototypeOf(pageObject)))
    .filter(([, d]) => typeof d.get === 'function')
    .map(([name]) => name);
}

// Lists: option grids, the cards, and the toast (several can be on screen at once; expectMessage
// picks the right one by its text).
const kindOf = (name: string): 'single' | 'list' => (/Options$|^cards$|^toast$/.test(name) ? 'list' : 'single');

test.describe.configure({ mode: 'serial' });

test('every generated locator finds its element on the running app', async ({ browser, baseURL }) => {
  requireOwnerLogin();
  const checks: Check[] = [];

  /** Counts the named locators of one page object, as the screen stands right now. */
  const check = async (ui: Pages, page: PageName, state: string, names: string[]) => {
    const pageObject = ui[page] as unknown as Record<string, Locator>;
    for (const name of names) {
      const kind = kindOf(name);
      const locator = pageObject[name];
      // Give lists and late-rendering elements a moment; a missing single element still counts 0.
      await locator.first().waitFor({ state: 'attached', timeout: 3000 }).catch(() => {});
      const count = await locator.count();
      const ok = kind === 'single' ? count === 1 : count >= 1;
      checks.push({ page, locator: name, state, count, kind, ok });
      expect.soft(count, `${page}.${name} in "${state}" should find ${kind === 'single' ? 'exactly one' : 'at least one'} element`)
        .toBe(kind === 'single' ? 1 : Math.max(count, 1));
    }
  };

  // ── Data the states need: a service, a window and a booking, made through the API as the owner.
  await removeTestData();
  const api = await request.newContext({ baseURL: API_URL });
  const { token } = await (await api.post('auth/login', { data: { email: OWNER_EMAIL, uid: OWNER_PASSWORD } })).json();
  const headers = { Authorization: `Bearer ${token}` };
  const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  for (const [path, data] of [
    ['services/create', { title: SERVICE, description: `${SERVICE} offered for booking.`, features: [], pricingPlans: [] }],
    ['availabilities', { startDate: ymd(DAY), endDate: ymd(addDays(DAY, 1)), services: [SERVICE], timeslots: [toSlot('9 AM'), toSlot('10 AM')] }],
    ['schedules', { contactName: 'Validator', selectedDate: ymd(DAY), services: [SERVICE], timeslots: [toSlot('9 AM')], note: NOTE }],
  ] as const) {
    const response = await api.post(path, { headers, data });
    expect(response.ok(), `set-up: POST ${path} → ${response.status()}`).toBeTruthy();
  }
  await api.dispose();

  try {
    // ── Login, signed out: default and register mode.
    const guest: Page = await browser.newPage({ baseURL });
    const guestUi = pagesOn(guest);
    await guestUi.login.open();
    await check(guestUi, 'login', 'sign-in form', ['emailField', 'passwordField', 'signInButton', 'registerLink']);
    await guestUi.login.clickRegisterLink();
    await check(guestUi, 'login', 'register form', ['displayNameField', 'emailField', 'passwordField', 'createAccountButton', 'signInLink']);
    await guest.close();

    // ── The manager screens, as the owner.
    const actors = new Actors(browser, baseURL!);
    await actors.as('owner');
    const ui = pagesOn(actors.page);

    await ui.service.open();
    await check(ui, 'service', 'default', ['serviceManagerTab', 'titleField', 'chooseAnImageToRepresentYourServiceField', 'descriptionField', 'addFeatureButton', 'addPricingPlanButton', 'addServiceButton', 'cards']);
    await ui.service.clickAddPricingPlan();
    await check(ui, 'service', 'with a pricing plan', ['planNameField', 'initialSetupFeeField', 'monthlySubscriptionField', 'addPlanFeatureButton', 'removePlanButton']);
    await ui.service.editCard(SERVICE);
    await check(ui, 'service', 'editing a service', ['updateServiceButton']);

    await ui.availability.open();
    await check(ui, 'availability', 'default', ['availabilityManagerTab', 'startDateField', 'endDateField', 'servicesOptions', 'timeslotsOptions', 'addAvailabilityButton', 'cards']);
    await ui.availability.editCard(SERVICE);
    await check(ui, 'availability', 'editing a window', ['updateAvailabilityButton']);

    await ui.schedule.open();
    await check(ui, 'schedule', 'default', ['scheduleManagerTab', 'contactNameField', 'chooseADateField', 'noteOptionalField', 'addScheduleButton', 'cards']);
    await ui.schedule.fillChooseADate(toInput(DAY));
    await check(ui, 'schedule', 'date picked', ['servicesOptions']);
    await ui.schedule.pickService(SERVICE);
    await check(ui, 'schedule', 'service picked', ['timeslotsOptions']);
    await ui.schedule.editCard(NOTE);
    await check(ui, 'schedule', 'editing a booking', ['updateScheduleButton']);
    await check(ui, 'notifications', 'after an action (editing shows a toast)', ['toast']);

    await actors.close();
  } finally {
    await removeTestData();
  }

  // ── Every locator of every generated page object must have been checked somewhere.
  const probe = pagesOn(await browser.newPage());
  const unchecked: string[] = [];
  for (const page of Object.keys(probe) as PageName[]) {
    for (const name of locatorsOf(probe[page])) {
      if (!checks.some(c => c.page === page && c.locator === name)) unchecked.push(`${page}.${name}`);
    }
  }
  expect.soft(unchecked, 'locators the validator never checked').toEqual([]);

  // ── Report.
  const failed = checks.filter(c => !c.ok);
  const lines = [
    '# Live-locator validation',
    '',
    `${checks.length - failed.length} of ${checks.length} checks pass` + (unchecked.length ? `; ${unchecked.length} locators never checked` : '; every locator checked') + '.',
    '',
    '| Page object | Locator | State | Found | Expected | |',
    '|---|---|---|---|---|---|',
    ...checks.map(c => `| ${c.page} | \`${c.locator}\` | ${c.state} | ${c.count} | ${c.kind === 'single' ? 'exactly 1' : '1 or more'} | ${c.ok ? '✅' : '❌'} |`),
    ...unchecked.map(u => `| ${u.split('.')[0]} | \`${u.split('.')[1]}\` | never checked | – | – | ❌ |`),
    ''
  ];
  fs.mkdirSync('test-results', { recursive: true });
  fs.writeFileSync('test-results/locator-report.md', lines.join('\n'));
  await test.info().attach('locator-report.md', { body: lines.join('\n'), contentType: 'text/markdown' });
  console.log(lines.slice(0, 3).join('\n'));
  for (const f of failed) console.log(`  ❌ ${f.page}.${f.locator} in "${f.state}": found ${f.count}`);
  for (const u of unchecked) console.log(`  ❌ ${u}: never checked`);
});
