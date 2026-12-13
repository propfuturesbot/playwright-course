import { test, expect } from '@playwright/test';
import { LoginPage } from './login-page';

test('sign in through the page object', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.signIn('admin@orderly.test', 'orderly123');

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
