// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
import { Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ScheduleManagerPage extends BasePage {
  // pages/feature/feature.component.html:5
  private get scheduleManagerTab(): Locator { return this.page.getByRole('button', { name: 'Schedule Manager', exact: true }); }

  // components/schedule-manager/schedule-manager.component.html:40 (required)
  private get contactNameField(): Locator { return this.page.getByLabel('Contact Name'); }

  // components/schedule-manager/schedule-manager.component.html:55 (required)
  private get chooseADateField(): Locator { return this.page.getByRole('textbox', { name: 'Choose a date', exact: true }); }

  // components/schedule-manager/schedule-manager.component.html:113
  private get noteOptionalField(): Locator { return this.page.getByLabel('Note (Optional)'); }

  // components/schedule-manager/schedule-manager.component.html:76
  private get servicesOptions(): Locator { return this.page.locator('.services-grid button'); }

  // components/schedule-manager/schedule-manager.component.html:94
  private get timeslotsOptions(): Locator { return this.page.locator('.timeslot-grid button'); }

  // components/schedule-manager/schedule-manager.component.html:123 (text set at components/schedule-manager/schedule-manager.component.ts:37)
  private get addScheduleButton(): Locator { return this.page.getByRole('button', { name: 'Add Schedule', exact: true }); }

  // components/schedule-manager/schedule-manager.component.html:123 (text set at components/schedule-manager/schedule-manager.component.ts:340)
  private get updateScheduleButton(): Locator { return this.page.getByRole('button', { name: 'Update Schedule', exact: true }); }

  // components/schedule-manager/schedule-manager.component.html:6
  private get cards(): Locator { return this.page.locator('app-horizontal-card-list mat-card'); }

  async open(): Promise<void> {
    await this.scheduleManagerTab.click();
    await this.page.waitForLoadState('networkidle');   // the screen loads its data when it opens
  }

  async fillContactName(value: string): Promise<void> {
    await this.contactNameField.fill(value);
  }

  async fillChooseADate(value: string): Promise<void> {
    await this.chooseADateField.fill(value);
    await this.chooseADateField.blur();   // the datepicker validates on blur
  }

  async fillNoteOptional(value: string): Promise<void> {
    await this.noteOptionalField.fill(value);
  }

  async pickService(option: string): Promise<void> {
    await this.servicesOptions.filter({ hasText: option }).click();
  }

  async getServiceOptions(): Promise<string[]> {
    return (await this.servicesOptions.allInnerTexts()).map(o => o.trim());
  }

  async pickTimeslot(option: string): Promise<void> {
    await this.timeslotsOptions.filter({ hasText: option }).click();
  }

  async getTimeslotOptions(): Promise<string[]> {
    return (await this.timeslotsOptions.allInnerTexts()).map(o => o.trim());
  }

  async clickAddSchedule(): Promise<void> {
    await this.addScheduleButton.click();
  }

  async clickUpdateSchedule(): Promise<void> {
    await this.updateScheduleButton.click();
  }

  async getCardTexts(): Promise<string[]> {
    return this.cards.allInnerTexts();
  }

  async editCard(cardText: string): Promise<void> {
    await this.cards.filter({ hasText: cardText }).getByRole('button', { name: 'Edit' }).click();
  }

  async deleteCard(cardText: string): Promise<void> {
    this.setupDialogHandler();   // Delete asks for confirmation
    await this.cards.filter({ hasText: cardText }).getByRole('button', { name: 'Delete' }).click();
  }
}
