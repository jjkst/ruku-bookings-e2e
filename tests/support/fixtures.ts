// Written once per app: who is acting, the page objects on their page, and cleanup.
import { test as base, createBdd } from 'playwright-bdd';
import { Browser, Page, request } from '@playwright/test';
import { pagesOn, Pages } from '../page-objects/pages';

const OWNER_EMAIL = process.env.OWNER_EMAIL ?? '';
const OWNER_PASSWORD = process.env.OWNER_PASSWORD ?? '';
const API_URL = process.env.API_URL ?? 'http://localhost:5002/api/';

export const SERVICE = 'Website Audit';
const TEST_EMAIL_DOMAIN = '@example.test';

function requireOwnerLogin(): void {
  if (!OWNER_EMAIL || !OWNER_PASSWORD) {
    throw new Error('Set OWNER_EMAIL and OWNER_PASSWORD in .env (copy .env.example).');
  }
}

/**
 * Each person in a scenario (owner, customer, Alice, Bob) gets their own browser context,
 * the way two people use two browsers. The owner signs in; anyone else registers.
 */
export class Actors {
  readonly runId = Math.random().toString(36).slice(2, 10);
  current = '';
  private readonly pages = new Map<string, Page>();

  constructor(private readonly browser: Browser, private readonly baseURL: string) {}

  /** The page of whoever is acting. */
  get page(): Page {
    const page = this.pages.get(this.current);
    if (!page) throw new Error('No one is acting yet: a step must call actors.as(...) first.');
    return page;
  }

  async as(actor: string): Promise<void> {
    actor = actor.toLowerCase();
    this.current = actor;
    if (this.pages.has(actor)) return;

    const context = await this.browser.newContext({ baseURL: this.baseURL });
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    this.pages.set(actor, page);

    const { login } = pagesOn(page);
    await login.open();
    if (actor === 'owner') {
      requireOwnerLogin();
      await login.fillEmail(OWNER_EMAIL);
      await login.fillPassword(OWNER_PASSWORD);
      await login.clickSignIn();
    } else {
      await login.clickRegisterLink();
      await login.fillDisplayName(this.displayName(actor));
      await login.fillEmail(this.email(actor));
      await login.fillPassword(`pw-${actor}-${this.runId}`);
      await login.clickCreateAccount();
    }
    await page.waitForURL('**/features/**');
  }

  displayName(actor: string): string {
    return `${actor[0].toUpperCase()}${actor.slice(1)} ${this.runId}`;
  }

  email(actor: string): string {
    return `${actor.toLowerCase()}.${this.runId}${TEST_EMAIL_DOMAIN}`;
  }

  /** The note an actor puts on their booking, which identifies it in any list. */
  note(actor: string): string {
    return `${actor.toLowerCase()} booking ${this.runId}`;
  }

  async close(): Promise<void> {
    for (const page of this.pages.values()) await page.context().close();
  }
}

/**
 * The journeys act only through the UI; the API is used only to remove what they create:
 * the Website Audit service with its availability and bookings, and example.test accounts.
 */
async function removeTestData(): Promise<void> {
  requireOwnerLogin();
  const api = await request.newContext({ baseURL: API_URL });
  try {
    const login = await api.post('auth/login', { data: { email: OWNER_EMAIL, uid: OWNER_PASSWORD } });
    if (!login.ok()) throw new Error(`Owner login for cleanup failed: ${login.status()}`);
    const { token } = await login.json();
    const headers = { Authorization: `Bearer ${token}` };

    const deleteWhere = async (resource: string, matches: (row: any) => boolean) => {
      const rows: any[] = await (await api.get(resource, { headers })).json();
      for (const row of rows.filter(matches)) {
        const response = await api.delete(`${resource}/${row.id}`, { headers });
        if (!response.ok()) throw new Error(`DELETE ${resource}/${row.id} returned ${response.status()}`);
      }
    };
    await deleteWhere('schedules', r => (r.services ?? []).includes(SERVICE));
    await deleteWhere('availabilities', r => (r.services ?? []).includes(SERVICE));
    await deleteWhere('services', r => r.title === SERVICE);
    await deleteWhere('users', r => String(r.email ?? '').toLowerCase().endsWith(TEST_EMAIL_DOMAIN));
  } finally {
    await api.dispose();
  }
}

type Fixtures = { actors: Actors; ui: Pages; bookingData: void };

export const test = base.extend<Fixtures>({
  bookingData: [async ({}, use) => {
    await removeTestData();
    await use();
    await removeTestData();
  }, { auto: true }],

  actors: async ({ browser, baseURL }, use) => {
    const actors = new Actors(browser, baseURL!);
    await use(actors);
    await actors.close();
  },

  // Page objects on the page of whoever is acting right now.
  ui: async ({ actors }, use) => {
    await use(new Proxy({} as Pages, { get: (_, key) => pagesOn(actors.page)[key as keyof Pages] }));
  },
});

export const { Given, When, Then } = createBdd(test);
