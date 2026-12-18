// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
import { Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class AvailabilityManagerPage extends BasePage {
  // pages/feature/feature.component.html:4
  private get availabilityManagerTab(): Locator { return this.page.getByRole('button', { name: 'Availability Manager', exact: true }); }

  // components/availability-manager/availability-manager.component.html:39 (required)
  private get startDateField(): Locator { return this.page.getByRole('textbox', { name: 'Start Date', exact: true }); }

  // components/availability-manager/availability-manager.component.html:58 (required)
  private get endDateField(): Locator { return this.page.getByRole('textbox', { name: 'End Date', exact: true }); }

  // components/availability-manager/availability-manager.component.html:77
  private get servicesOptions(): Locator { return this.page.locator('.services-grid button'); }

  // components/availability-manager/availability-manager.component.html:95
  private get timeslotsOptions(): Locator { return this.page.locator('.timeslot-grid button'); }

  // components/availability-manager/availability-manager.component.html:113 (text set at components/availability-manager/availability-manager.component.ts:34)
  private get addAvailabilityButton(): Locator { return this.page.getByRole('button', { name: 'Add Availability', exact: true }); }

  // components/availability-manager/availability-manager.component.html:113 (text set at components/availability-manager/availability-manager.component.ts:239)
  private get updateAvailabilityButton(): Locator { return this.page.getByRole('button', { name: 'Update Availability', exact: true }); }

  // components/availability-manager/availability-manager.component.html:6
  private get cards(): Locator { return this.page.locator('app-horizontal-card-list mat-card'); }

  async open(): Promise<void> {
    await this.availabilityManagerTab.click();
    await this.page.waitForLoadState('networkidle');   // the screen loads its data when it opens
  }

  async fillStartDate(value: string): Promise<void> {
    await this.startDateField.fill(value);
    await this.startDateField.blur();   // the datepicker validates on blur
  }

  async fillEndDate(value: string): Promise<void> {
    await this.endDateField.fill(value);
    await this.endDateField.blur();   // the datepicker validates on blur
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

  async clickAddAvailability(): Promise<void> {
    await this.addAvailabilityButton.click();
  }

  async clickUpdateAvailability(): Promise<void> {
    await this.updateAvailabilityButton.click();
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
