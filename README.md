# Ruku Bookings E2E

End-to-end journeys for Ruku Bookings: real people (an owner and their customers) using the real UI against the real API and database, with nothing mocked.

They're written in **TypeScript with [playwright-bdd](https://github.com/vitalets/playwright-bdd)**, the same stack as the Angular app they drive, and built on the `playwright-typescript-bdd` framework. The files come from the QA pipeline shown on the jk-devsite.com home page; see `../docs/qa-pipeline-flow.md` for the whole flow.

| Path | Where it comes from |
|---|---|
| `tests/features/booking.feature` | Generated from the reviewed use-case flow (pipeline step 4) |
| `tests/page-objects/*.page.ts`, `pages.ts` (not `base.page.ts`) | Generated from the Ruku Bookings source (step 6). Regenerate them; don't edit by hand. |
| `tests/steps/booking.steps.ts` | Generated (step 5) and wired to the page objects (step 6). 19 bodies are generated; the 13 marked "Written by a person" say why step 6 left them pending. |
| `tests/support/fixtures.ts` | `actors`: one browser context per person (the owner signs in, anyone else registers). `ui`: the page objects on whoever is acting. Cleanup through the API before and after each scenario (only the `Website Audit` service and `@example.test` accounts). |
| `tests/support/booking-text.ts` | The use-case flow's wording to the app's formats (`15 Jan` → `1/15/2027`, `9 AM` → `9:00 AM - 10:00 AM`), and `eventually(...)` for lists that load asynchronously |
| `tests/support/booking-flows.ts` | Shared set-up written by a person (launch a service, open a window, book) |
| `tests/page-objects/base.page.ts` | From the `playwright-typescript-bdd` framework |
| `tests/validate/locators.spec.ts` | Live-locator validator, written once per app (see below) |
| `tests/support/actors.ts` | Who is acting, and cleanup; shared by the journeys and the validator |
| `tests/seed.spec.ts`, `.mcp.json`, `.claude/agents/` | Playwright MCP and its agents (see below) |

## Run

Prerequisites:

1. The local stack: `docker compose -f ../RukuApiService/docker-compose.local.yml up -d`
2. The frontend: `cd ../jk-portfolio && npm start`
3. Once: `npm ci`, then `npx playwright install chromium`
4. Once: `cp .env.example .env` and fill in the owner login your local API seeds (`ADMIN_EMAIL` / `ADMIN_UID`). `.env` is gitignored.

```bash
npm test
```

The journeys create and delete data, so `playwright.config.ts` refuses any `BASE_URL` that isn't the local stack.

### Live-locator validator

```bash
npx playwright test --project=validate
```

It puts each screen into the states where its elements appear (register mode, editing, with data) and checks every locator in the generated page objects against the running app:
- a single element must match exactly one element
- a list (option grids, cards, toasts) must match at least one
- every locator must be checked somewhere

The report is written to `test-results/locator-report.md`. Its first run found a generator fault the journeys never hit: the Sign In link also matched the site header's links. Link locators are now scoped to their container. Current result: 41 of 41 checks pass.

## Coverage

[COVERAGE.md](COVERAGE.md) traces each use case from the reviewed flow to its test case, UI journey, API checks and the recorded run, and lists the gaps. The QA pipeline's step 7 generates it.

## Current result

UC1, UC3, UC4 and UC5 pass. UC2 (reschedule) fails on a known app bug: `PUT /api/schedules/{id}` returns 500 because the form sends no `Id`. It's left open on purpose, with its fix written up.

UC4 failed once in nine full runs and then passed eight times in a row on its own; it's tracked as an open flake.

## Playwright MCP and agents

`.mcp.json` starts Playwright's test MCP server (`npx playwright run-test-mcp-server`), which gives Claude Code a real browser and this repo's test runner. Open Claude Code in this folder and approve the `playwright-test` server; it loads when the session starts.

Three agents live in `.claude/agents/`, created with `npx playwright init-agents --loop=claude`:

| Agent | Use it for | In the QA pipeline |
|---|---|---|
| `playwright-test-planner` | Explore the running app and write a plan under `specs/` | Step 1: draft or cross-check use cases; flags what the use-case flow misses |
| `playwright-test-generator` | Turn a plan into a test | Exploratory tests under `specs/` only; journeys come from the pipeline |
| `playwright-test-healer` | Debug a failing journey in a real browser and propose a fix | Step 7: diagnose, fix, rerun |

Each agent starts with **rules for this repo** that override its general instructions. Above all, the healer:

- only changes bodies marked "Written by a person" and the support code
- never edits generated files: a generator fault is reported and fixed in the generator
- never weakens an assertion or marks a real app bug `fixme`

Their starting point is `tests/seed.spec.ts`, a signed-in owner on the local stack (`npx playwright test --project=seed`).
