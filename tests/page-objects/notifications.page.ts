// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
import { Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class NotificationsPage extends BasePage {
  // base/base.component.ts (MatSnackBar)
  private get toast(): Locator { return this.page.locator('mat-snack-bar-container'); }

  /** Every message the components pass to showToast(), so a step can only expect one that exists. */
  static readonly knownMessages: readonly string[] = [
    'Image upload failed — service will be saved without image.',
    'Please fill in all required fields correctly.',
    'Service Added/Updated Successfully!',
    'A service with this name already exists.',
    'Error Adding Service',
    'Error loading existing services',
    'Service loaded for editing. Update the details and click "Update Service".',
    'Service deleted successfully!',
    'Error deleting services',
    'Error deleting service',
    'End date must be after start date',
    'Availability Added/Updated Successfully!',
    'Error Adding Availability',
    'Availability Dates collide with existing availability.',
    'Error loading existing availabilities',
    'Availability loaded for editing. Update the details and click "Update Availability".',
    'Availability deleted successfully!',
    'Error deleting availability',
    'Error loading existing schedules',
    'Error loading available services for date',
    'Schedule Added Successfully!',
    'Error Adding Schedule',
    'Schedule not found for update.',
    'Schedule Updated Successfully!',
    'Error Updating Schedule',
    'Error Adding/Updating Schedule',
    'Could not identify that schedule for editing.',
    'Schedule loaded for editing. Update the details and click "Update Schedule".',
    'Schedule deleted successfully!',
    'Error deleting schedule',
  ];

  async expectMessage(message: string, timeoutMs = 5000): Promise<void> {
    // Toasts close on their own, so collect every one that appears while waiting:
    // a failure then says what the person actually saw.
    const seen: string[] = [];
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      for (const text of await this.toast.allInnerTexts()) {
        const shown = text.trim();
        if (shown.includes(message)) return;
        if (shown && !seen.includes(shown)) seen.push(shown);
      }
      await this.page.waitForTimeout(100);
    }
    throw new Error(`Expected the message "${message}". Shown instead: [${seen.join(' | ')}]`);
  }
}
