import { Page, Locator, expect, Response } from '@playwright/test';
import pino from 'pino';

const logger = pino();

export class BasePage {
  protected readonly page: Page;
  protected dialogMessage: string | null = null;

  constructor(page: Page) {
    this.page = page;
  }

  // --- Dialog Handling ---
  private dialogHandlerAccept = async (dialog: any) => {
    logger.info(`Accepting dialog: ${dialog.message()}`);
    this.dialogMessage = dialog.message();
    await dialog.accept();
  };

  private dialogHandlerDismiss = async (dialog: any) => {
    logger.info(`Dismissing dialog: ${dialog.message()}`);
    this.dialogMessage = dialog.message();
    await dialog.dismiss();
  };

  protected setupDialogHandler(accept: boolean = true) {
    if (accept) {
      this.page.on('dialog', this.dialogHandlerAccept);
    } else {
      this.page.on('dialog', this.dialogHandlerDismiss);
    }
  }

  protected removeDialogHandler() {
    this.page.off('dialog', this.dialogHandlerAccept);
    this.page.off('dialog', this.dialogHandlerDismiss);
  }

  // --- UI Actions ---
  async titleCheck(title: string) {
    await expect(this.page).toHaveTitle(title);
  }

  async clickOnLink(linkName: string) {
    await this.page.getByRole('link', { name: linkName }).click();
  }

  async isElementVisible(locator: Locator, timeoutInSeconds: number = 5): Promise<boolean> {
    try {
      await locator.first().waitFor({ state: 'visible', timeout: timeoutInSeconds * 1000 });
      return await locator.first().isEnabled();
    } catch (e) {
      logger.warn(`Failed to verify element visibility: ${e}`);
      return false;
    }
  }

  // --- API Capture ---
  async captureApiResponses(urlPart: string, status: number, method: string, element: Locator) {
    const responses: any[] = [];
    
    this.page.on('response', async (res) => {
      if (res.url().includes(urlPart) && res.status() === status && res.request().method() === method) {
        responses.push(await res.json());
      }
    });

    await element.click();
    await this.page.waitForLoadState('networkidle'); 
    return responses;
  }

  // --- JSON Utility ---
  static flattenJson(data: any, path: string = '', dict: Record<string, any> = {}): Record<string, string> {
    for (const key in data) {
      const newPath = path ? `${path}.${key}` : key;
      if (typeof data[key] === 'object' && data[key] !== null && !Array.isArray(data[key])) {
        this.flattenJson(data[key], newPath, dict);
      } else {
        dict[newPath] = String(data[key]);
      }
    }
    return dict;
  }
}