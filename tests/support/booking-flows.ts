// Written by a person: shared set-up for the steps step 6 left pending.
import { Actors, SERVICE } from './fixtures';
import { Pages } from '../page-objects/pages';
import { eventually, toInput, toSlot } from './booking-text';

export async function launchService(actors: Actors, ui: Pages): Promise<void> {
  await actors.as('owner');
  await ui.service.open();
  await ui.service.fillTitle(SERVICE);
  await ui.service.fillDescription(`${SERVICE} offered for booking.`);
  await ui.service.clickAddService();
  await ui.notifications.expectMessage('Service Added/Updated Successfully!');
}

export async function openWindow(actors: Actors, ui: Pages, from: Date, to: Date, times: string[]): Promise<void> {
  await actors.as('owner');
  await ui.availability.open();
  await ui.availability.fillStartDate(toInput(from));
  await ui.availability.fillEndDate(toInput(to));
  await ui.availability.pickService(SERVICE);
  for (const time of times) await ui.availability.pickTimeslot(toSlot(time));
  await ui.availability.clickAddAvailability();
}

export async function pickDateAndService(actors: Actors, ui: Pages, date: Date): Promise<void> {
  await ui.schedule.fillContactName(actors.displayName(actors.current));
  await ui.schedule.fillChooseADate(toInput(date));
  await eventually(() => ui.schedule.getServiceOptions(), o => o.includes(SERVICE), `${SERVICE} to be offered on ${toInput(date)}`);
  await ui.schedule.pickService(SERVICE);
}

export async function book(actors: Actors, ui: Pages, actor: string, date: Date, time: string): Promise<void> {
  await actors.as(actor);
  await ui.schedule.open();
  await pickDateAndService(actors, ui, date);
  await ui.schedule.pickTimeslot(toSlot(time));
  await ui.schedule.fillNoteOptional(actors.note(actor));
  await ui.schedule.clickAddSchedule();
  await ui.notifications.expectMessage('Schedule Added Successfully!');
}

/** The booking cards in the acting person's list that belong to `actor`. */
export async function cardsFor(actors: Actors, ui: Pages, actor: string): Promise<string[]> {
  return (await ui.schedule.getCardTexts()).filter(card => card.includes(actors.note(actor)));
}
