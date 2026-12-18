// Generated from Booking.feature (step 5), then wired to the page objects (step 6).
// 19 of 32 bodies call the page objects; the rest were written by a person, each marked with why.
// `actors` (one browser per person) and booking-text (the doc's wording → the app's formats)
// are support code written once per app.
import { Given, When, Then } from '../support/fixtures';
import { eventually, sameList, toDate, toInput, toSlot, toSlotStart } from '../support/booking-text';
import { expect } from '@playwright/test';
import { SERVICE } from '../support/fixtures';
import { addDays, dayOf, toCard } from '../support/booking-text';
import { book, cardsFor, launchService, openWindow, pickDateAndService } from '../support/booking-flows';

// UC1: the owner has launched Website Audit and opened 10–20 Jan with 9 AM and 10 AM, and the customer has registered
Given(/^the (owner|customer|guest) has launched Website Audit and opened 10–(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) with (\d{1,2}(?::\d{2})? [AP]M) and (\d{1,2}(?::\d{2})? [AP]M), and the customer has registered$/, async ({ actors, ui }, actor: string, date: string, time: string, time2: string) => {
  // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
  const to = toDate(date);
  await launchService(actors, ui);
  await openWindow(actors, ui, dayOf(to, 10), to, [time, time2]);
  await ui.notifications.expectMessage('Availability Added/Updated Successfully!');
  await actors.as('customer');
});

// UC1, UC2, UC3: the customer opens Schedule Manager | the owner opens Schedule Manager
When(/^the (owner|customer|guest) opens Schedule Manager$/, async ({ actors, ui }, actor: string) => {
  await actors.as(actor);
  await ui.schedule.open();
});

// UC1: only dates from 10 to 20 Jan can be picked
Then(/^only dates from 10 to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) can be picked$/, async ({ actors, ui }, date: string) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "only dates from 10 to {date} can be picked".
  // The extractor doesn't model the datepicker's calendar, so this reads the page directly.
  // The date filter is applied when the calendar renders, and the screen loads its dates
  // asynchronously: a calendar opened too early shows every day disabled until it is reopened.
  // So each attempt opens the calendar, reads the month, and closes it again.
  const to = toDate(date);
  const page = actors.page;
  const target = to.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
  const expected = Array.from({ length: to.getDate() - 9 }, (_, i) => 10 + i);
  const pickableDays = async () => {
    await page.getByRole('button', { name: 'Open calendar' }).click();
    const period = page.locator('.mat-calendar-period-button');
    for (let i = 0; i < 24 && !(await period.innerText()).toUpperCase().includes(target); i++) {
      await page.getByRole('button', { name: 'Next month' }).click();
    }
    const cells = page.locator('.mat-calendar-body-cell:not(.mat-calendar-body-disabled) .mat-calendar-body-cell-content');
    const days = (await cells.allInnerTexts()).map(d => Number(d.trim()));
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    return days;
  };
  await eventually(pickableDays, days => days.join() === expected.join(), `pickable days ${expected.join(', ')} in ${target}`);
});

// UC1: the customer picks 15 Jan
When(/^the (owner|customer|guest) picks (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))$/, async ({ actors, ui }, actor: string, date: string) => {
  await actors.as(actor);
  await ui.schedule.fillChooseADate(toInput(toDate(date)));
});

// UC1: only Website Audit is offered
Then(/^only Website Audit is offered$/, async ({ actors, ui }) => {
  await eventually(() => ui.schedule.getServiceOptions(), o => sameList(o, ['Website Audit']), 'only Website Audit offered');
});

// UC1: the customer picks Website Audit
When(/^the (owner|customer|guest) picks Website Audit$/, async ({ actors, ui }, actor: string) => {
  await actors.as(actor);
  await ui.schedule.pickService('Website Audit');
});

// UC1: only 9 AM and 10 AM are offered
Then(/^only (\d{1,2}(?::\d{2})? [AP]M) and (\d{1,2}(?::\d{2})? [AP]M) are offered$/, async ({ actors, ui }, time: string, time2: string) => {
  await eventually(() => ui.schedule.getTimeslotOptions(), o => sameList(o, [toSlot(time), toSlot(time2)]), 'only {time} and {time2} offered');
});

// UC1: the customer enters their name, picks 9 AM, adds a note and clicks Add Schedule
When(/^the (owner|customer|guest) enters their name, picks (\d{1,2}(?::\d{2})? [AP]M), adds a note and clicks Add Schedule$/, async ({ actors, ui }, actor: string, time: string) => {
  await actors.as(actor);
  await ui.schedule.fillContactName(actors.displayName(actor));
  await ui.schedule.pickTimeslot(toSlot(time));
  await ui.schedule.fillNoteOptional(actors.note(actor));
  await ui.schedule.clickAddSchedule();
});

// UC1: "Schedule Added Successfully!" is shown and the booking appears in their list
Then(/^"([^"]*)" is shown and the booking appears in their list$/, async ({ actors, ui }, message: string) => {
  await ui.notifications.expectMessage(message);
  await eventually(() => ui.schedule.getCardTexts(), c => c.some(x => x.includes(actors.note(actors.current))), 'the booking appears in their list');
});

// UC1: the booking is listed for 15 Jan at 9 AM
Then(/^the booking is listed for (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) at (\d{1,2}(?::\d{2})? [AP]M)$/, async ({ actors, ui }, date: string, time: string) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "the booking is listed for {date} at {time}".
  await eventually(() => cardsFor(actors, ui, 'customer'),
    c => c.length === 1 && c[0].includes(toCard(toDate(date))) && c[0].includes(toSlotStart(time)),
    `one booking on ${toCard(toDate(date))} at ${toSlotStart(time)} in the owner's list`);
});

// UC2, UC3: the customer has a 9 AM booking on 15 Jan for Website Audit
Given(/^the (owner|customer|guest) has a (\d{1,2}(?::\d{2})? [AP]M) booking on (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) for Website Audit$/, async ({ actors, ui }, actor: string, time: string, date: string) => {
  // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
  const day = toDate(date);
  await launchService(actors, ui);
  await openWindow(actors, ui, day, addDays(day, 1), ['9 AM', '10 AM']);
  await ui.notifications.expectMessage('Availability Added/Updated Successfully!');
  await book(actors, ui, actor, day, time);
});

// UC2: the customer clicks Edit on the booking
When(/^the (owner|customer|guest) clicks Edit on the booking$/, async ({ actors, ui }, actor: string) => {
  await actors.as(actor);
  await ui.schedule.editCard(actors.note(actor));
});

// UC2: the form loads it and the button reads Update Schedule
Then(/^the form loads it and the button reads Update Schedule$/, async ({ actors, ui }) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "the form loads it", "the button reads Update Schedule".
  // The page objects expose actions, not state, so this reads the page directly.
  await expect(actors.page.getByRole('button', { name: 'Update Schedule', exact: true })).toBeVisible();
});

// UC2: the customer picks 10 AM instead of 9 AM and clicks Update Schedule
When(/^the (owner|customer|guest) picks (\d{1,2}(?::\d{2})? [AP]M) instead of (\d{1,2}(?::\d{2})? [AP]M) and clicks Update Schedule$/, async ({ actors, ui }, actor: string, time: string, time2: string) => {
  await actors.as(actor);
  await ui.schedule.pickTimeslot(toSlot(time2));   // slots toggle: deselect the old one
  await ui.schedule.pickTimeslot(toSlot(time));
  await ui.schedule.clickUpdateSchedule();
});

// UC2: "Schedule Updated Successfully!" is shown and the booking shows 10 AM
Then(/^"([^"]*)" is shown and the booking shows (\d{1,2}(?::\d{2})? [AP]M)$/, async ({ actors, ui }, message: string, time: string) => {
  await ui.notifications.expectMessage(message);
  await eventually(() => ui.schedule.getCardTexts(), c => c.some(x => x.includes(actors.note(actors.current)) && x.includes(toSlotStart(time))), 'the booking shows {time}');
});

// UC2: exactly one booking is listed for 15 Jan, now at 10 AM
Then(/^exactly one booking is listed for (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)), now at (\d{1,2}(?::\d{2})? [AP]M)$/, async ({ actors, ui }, date: string, time: string) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "exactly one booking is listed for {date}", "now at {time}".
  await eventually(() => cardsFor(actors, ui, 'customer'),
    c => c.length === 1 && c[0].includes(toCard(toDate(date))) && c[0].includes(toSlotStart(time)),
    `exactly one booking on ${toCard(toDate(date))} at ${toSlotStart(time)}`);
});

// UC3: the customer clicks Delete on the booking and confirms
When(/^the (owner|customer|guest) clicks Delete on the booking and confirms$/, async ({ actors, ui }, actor: string) => {
  await actors.as(actor);
  await ui.schedule.deleteCard(actors.note(actor));
  // deleteCard accepts the confirmation dialog
});

// UC3: "Schedule deleted successfully!" is shown and the booking leaves their list
Then(/^"([^"]*)" is shown and the booking leaves their list$/, async ({ actors, ui }, message: string) => {
  await ui.notifications.expectMessage(message);
  await eventually(() => ui.schedule.getCardTexts(), c => !c.some(x => x.includes(actors.note(actors.current))), 'the booking leaves their list');
});

// UC3: the booking is no longer listed
Then(/^the booking is no longer listed$/, async ({ actors, ui }) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "the booking is no longer listed".
  await eventually(() => cardsFor(actors, ui, 'customer'), c => c.length === 0, "the booking to be gone from the owner's list");
});

// UC3: the customer picks 15 Jan and Website Audit
When(/^the (owner|customer|guest) picks (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) and Website Audit$/, async ({ actors, ui }, actor: string, date: string) => {
  await actors.as(actor);
  await ui.schedule.fillChooseADate(toInput(toDate(date)));
  await ui.schedule.pickService('Website Audit');
});

// UC3: 9 AM is offered again
Then(/^(\d{1,2}(?::\d{2})? [AP]M) is offered again$/, async ({ actors, ui }, time: string) => {
  await eventually(() => ui.schedule.getTimeslotOptions(), o => o.includes(toSlot(time)), 'the slot to be offered again');
});

// UC4: Alice and Bob have registered, and the owner has opened 15 Jan for Website Audit with 9 AM and 10 AM
Given(/^Alice and Bob have registered, and the owner has opened (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) for Website Audit with (\d{1,2}(?::\d{2})? [AP]M) and (\d{1,2}(?::\d{2})? [AP]M)$/, async ({ actors, ui }, date: string, time: string, time2: string) => {
  // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
  const day = toDate(date);
  await launchService(actors, ui);
  await openWindow(actors, ui, day, addDays(day, 1), [time, time2]);
  await ui.notifications.expectMessage('Availability Added/Updated Successfully!');
  await actors.as('alice');
  await actors.as('bob');
});

// UC4: Alice books 9 AM on 15 Jan for Website Audit
When(/^Alice books (\d{1,2}(?::\d{2})? [AP]M) on (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) for Website Audit$/, async ({ actors, ui }, time: string, date: string) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "books {time} on {date} for Website Audit".
  await actors.as('alice');
  await ui.schedule.open();
  await pickDateAndService(actors, ui, toDate(date));
  await ui.schedule.pickTimeslot(toSlot(time));
  await ui.schedule.fillNoteOptional(actors.note('alice'));
  await ui.schedule.clickAddSchedule();
});

// UC4, UC5: "Schedule Added Successfully!" is shown | "Availability Dates collide with existing availability." is shown
Then(/^"([^"]*)" is shown$/, async ({ actors, ui }, message: string) => {
  await ui.notifications.expectMessage(message);
});

// UC4: Bob opens Schedule Manager
When(/^Bob opens Schedule Manager$/, async ({ actors, ui }) => {
  await actors.as('bob');
  await ui.schedule.open();
});

// UC4: Alice's booking is not in his list
Then(/^Alice's booking is not in his list$/, async ({ actors, ui }) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "Alice's booking is not in his list".
  await actors.page.waitForLoadState('networkidle');
  expect(await cardsFor(actors, ui, 'alice'), "Bob can see Alice's booking").toHaveLength(0);
});

// UC4: Bob picks 15 Jan and Website Audit
When(/^Bob picks (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) and Website Audit$/, async ({ actors, ui }, date: string) => {
  await actors.as('bob');
  await ui.schedule.fillChooseADate(toInput(toDate(date)));
  await ui.schedule.pickService('Website Audit');
});

// UC4: only 10 AM is offered
Then(/^only (\d{1,2}(?::\d{2})? [AP]M) is offered$/, async ({ actors, ui }, time: string) => {
  await eventually(() => ui.schedule.getTimeslotOptions(), o => sameList(o, [toSlot(time)]), 'only {time} offered');
});

// UC5: the owner has a Website Audit window from 10 to 20 Jan
Given(/^the (owner|customer|guest) has a Website Audit window from 10 to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))$/, async ({ actors, ui }, actor: string, date: string) => {
  // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
  const to = toDate(date);
  await launchService(actors, ui);
  await openWindow(actors, ui, dayOf(to, 10), to, ['9 AM']);
  await ui.notifications.expectMessage('Availability Added/Updated Successfully!');
});

// UC5: the owner adds a Website Audit window from 18 to 25 Jan
When(/^the (owner|customer|guest) adds a Website Audit window from 18 to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))$/, async ({ actors, ui }, actor: string, date: string) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "adds a Website Audit window from 18 to {date}".
  const to = toDate(date);
  await openWindow(actors, ui, dayOf(to, 18), to, ['9 AM']);
});

// UC5: the owner checks the availability list
When(/^the (owner|customer|guest) checks the availability list$/, async ({ actors, ui }, actor: string) => {
  await actors.as(actor);
  await ui.availability.open();
});

// UC5: only the 10–20 Jan window is listed
Then(/^only the 10–(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) window is listed$/, async ({ actors, ui }, date: string) => {
  // Written by a person. Step 6 left it pending: no page-object method matches "only the 10–{date} window is listed".
  await eventually(() => ui.availability.getCardTexts(), c => c.filter(x => x.includes(SERVICE)).length === 1, `one ${SERVICE} window`);
});
