// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
import { Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  // pages/login/login.component.html:29 (required)
  private get emailField(): Locator { return this.page.getByLabel('Email'); }

  // pages/login/login.component.html:36 (required)
  private get passwordField(): Locator { return this.page.getByLabel('Password'); }

  // pages/login/login.component.html:52 (required)
  private get displayNameField(): Locator { return this.page.getByLabel('Display Name'); }

  // pages/login/login.component.html:42
  private get signInButton(): Locator { return this.page.getByRole('button', { name: 'Sign In', exact: true }); }

  // pages/login/login.component.html:71
  private get createAccountButton(): Locator { return this.page.getByRole('button', { name: 'Create Account', exact: true }); }

  // pages/login/login.component.html:80 (no href, so matched by text, within app-login .toggle-mode)
  private get registerLink(): Locator { return this.page.locator('app-login .toggle-mode').getByText('Register', { exact: true }); }

  // pages/login/login.component.html:83 (no href, so matched by text, within app-login .toggle-mode)
  private get signInLink(): Locator { return this.page.locator('app-login .toggle-mode').getByText('Sign In', { exact: true }); }

  async open(): Promise<void> {
    await this.page.goto('/login');
  }

  async fillEmail(value: string): Promise<void> {
    await this.emailField.fill(value);
  }

  async fillPassword(value: string): Promise<void> {
    await this.passwordField.fill(value);
  }

  async fillDisplayName(value: string): Promise<void> {
    await this.displayNameField.fill(value);
  }

  async clickSignIn(): Promise<void> {
    await this.signInButton.click();
  }

  async clickCreateAccount(): Promise<void> {
    await this.createAccountButton.click();
  }

  async clickRegisterLink(): Promise<void> {
    await this.registerLink.click();
  }

  async clickSignInLink(): Promise<void> {
    await this.signInLink.click();
  }
}
