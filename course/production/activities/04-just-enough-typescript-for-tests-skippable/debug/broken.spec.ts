import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// A small page object for the Orderly sign-in page.
class LoginPage {
  readonly email = this.page.getByLabel('Email');
  readonly password = this.page.getByLabel('Password');
  readonly signInButton = this.page.getByRole('button', {
    name: 'Sign in',
  });

  constructor(private readonly page: Page) {}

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
