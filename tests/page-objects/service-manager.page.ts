// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
import { Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ServiceManagerPage extends BasePage {
  // pages/feature/feature.component.html:3
  private get serviceManagerTab(): Locator { return this.page.getByRole('button', { name: 'Service Manager', exact: true }); }

  // components/service-manager/service-manager.component.html:36 (required)
  private get titleField(): Locator { return this.page.getByLabel('Title'); }

  // components/service-manager/service-manager.component.html:50
  private get chooseAnImageToRepresentYourServiceField(): Locator { return this.page.getByLabel('Choose an image to represent your service'); }

  // components/service-manager/service-manager.component.html:68 (required)
  private get descriptionField(): Locator { return this.page.getByLabel('Description'); }

  // components/service-manager/service-manager.component.html:131
  private get planNameField(): Locator { return this.page.getByLabel('Plan Name'); }

  // components/service-manager/service-manager.component.html:140
  private get initialSetupFeeField(): Locator { return this.page.getByLabel('Initial Setup Fee'); }

  // components/service-manager/service-manager.component.html:148
  private get monthlySubscriptionField(): Locator { return this.page.getByLabel('Monthly Subscription'); }

  // components/service-manager/service-manager.component.html:107
  private get addFeatureButton(): Locator { return this.page.getByRole('button', { name: 'Add Feature', exact: true }); }

  // components/service-manager/service-manager.component.html:182
  private get addPlanFeatureButton(): Locator { return this.page.getByRole('button', { name: 'Add Plan Feature', exact: true }); }

  // components/service-manager/service-manager.component.html:191
  private get removePlanButton(): Locator { return this.page.getByRole('button', { name: 'Remove Plan', exact: true }); }

  // components/service-manager/service-manager.component.html:201
  private get addPricingPlanButton(): Locator { return this.page.getByRole('button', { name: 'Add Pricing Plan', exact: true }); }

  // components/service-manager/service-manager.component.html:213 (text set at components/service-manager/service-manager.component.ts:41)
  private get addServiceButton(): Locator { return this.page.getByRole('button', { name: 'Add Service', exact: true }); }

  // components/service-manager/service-manager.component.html:213 (text set at components/service-manager/service-manager.component.ts:275)
  private get updateServiceButton(): Locator { return this.page.getByRole('button', { name: 'Update Service', exact: true }); }

  // components/service-manager/service-manager.component.html:6
  private get cards(): Locator { return this.page.locator('app-horizontal-card-list mat-card'); }

  async open(): Promise<void> {
    await this.serviceManagerTab.click();
    await this.page.waitForLoadState('networkidle');   // the screen loads its data when it opens
  }

  async fillTitle(value: string): Promise<void> {
    await this.titleField.fill(value);
  }

  async fillChooseAnImageToRepresentYourService(value: string): Promise<void> {
    await this.chooseAnImageToRepresentYourServiceField.fill(value);
  }

  async fillDescription(value: string): Promise<void> {
    await this.descriptionField.fill(value);
  }

  async fillPlanName(value: string): Promise<void> {
    await this.planNameField.fill(value);
  }

  async fillInitialSetupFee(value: string): Promise<void> {
    await this.initialSetupFeeField.fill(value);
  }

  async fillMonthlySubscription(value: string): Promise<void> {
    await this.monthlySubscriptionField.fill(value);
  }

  async clickAddFeature(): Promise<void> {
    await this.addFeatureButton.click();
  }

  async clickAddPlanFeature(): Promise<void> {
    await this.addPlanFeatureButton.click();
  }

  async clickRemovePlan(): Promise<void> {
    await this.removePlanButton.click();
  }

  async clickAddPricingPlan(): Promise<void> {
    await this.addPricingPlanButton.click();
  }

  async clickAddService(): Promise<void> {
    await this.addServiceButton.click();
  }

  async clickUpdateService(): Promise<void> {
    await this.updateServiceButton.click();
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
