import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

// A small page object for the Orderly sign-in page.
class LoginPage {
  readonly page: Page;
  readonly email: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', {
      name: 'Sign in',
    });
  }

  async signIn(email: string, password: string) {
    await this.page.goto('/login');
    await this.email.fill(email);
    await this.password.fill(password);
    await this.signInButton.click();
  }
}

test('sign in through the page object', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.signIn('admin@orderly.test', 'orderly123');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
