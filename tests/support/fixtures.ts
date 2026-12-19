// Written once per app: the journeys' fixtures: who is acting (actors.ts), the page objects on
// their page, and cleanup before and after each scenario.
import { test as base, createBdd } from 'playwright-bdd';
import { pagesOn, Pages } from '../page-objects/pages';
import { Actors, removeTestData } from './actors';

export { Actors, SERVICE } from './actors';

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
