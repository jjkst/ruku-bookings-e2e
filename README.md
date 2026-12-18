# Ruku Bookings E2E

End-to-end journeys for Ruku Bookings: real people (an owner and their customers) using the real UI against the real API and database, with nothing mocked.

The files come from the QA pipeline shown on the jk-devsite.com home page. See `../docs/qa-pipeline-flow.md` for the whole flow.

| Folder | Where it comes from |
|---|---|
| `Features/Booking.feature` | Generated from the reviewed use-case flow (pipeline step 4) |
| `PageObjects/*Page.cs` (except `BasePage`) | Generated from the Ruku Bookings source (step 6). Regenerate them; don't edit by hand. |
| `Steps/BookingSteps.cs` | Generated (step 5) and wired to the page objects (step 6). Bodies marked "Written by a person" say why step 6 left them pending. |
| `Support/BookingActors.cs` | One browser context per person; the owner signs in, anyone else registers |
| `Support/BookingData.cs` | Removes what the journeys create, through the API (only the `Website Audit` service and `@example.test` accounts) |
| `Support/BookingText.cs` | The use-case flow's wording to the app's formats (`15 Jan` → `1/15/2027`, `9 AM` → `9:00 AM - 10:00 AM`) |
| `Steps/Hooks.cs`, `PageObjects/BasePage.cs`, other `Support/` files | Framework base from PlaywrightReqnRollCSharp: browser set-up, tracing, Extent reports, NLog |

## Run

Prerequisites:

1. The local stack: `docker compose -f ../RukuApiService/docker-compose.local.yml up -d`
2. The frontend: `cd ../jk-portfolio && npm start`
3. Playwright 1.56's Chromium, once: `npx playwright@1.56.0 install chromium`
4. Your run settings, once: `cp local.runsettings.example local.runsettings`, then fill in the owner login your local API seeds (`ADMIN_EMAIL` / `ADMIN_UID`). `local.runsettings` is gitignored.

```bash
dotnet test --settings local.runsettings
```

These journeys create and delete data, so they only run against the local stack. `EnvironmentVariables` refuses any other environment.

## Current result

UC1, UC3, UC4 and UC5 pass. UC2 (reschedule) fails on a known app bug: `PUT /api/schedules/{id}` returns 500 because the form sends no `Id`. It's left open on purpose, with its fix written up.
