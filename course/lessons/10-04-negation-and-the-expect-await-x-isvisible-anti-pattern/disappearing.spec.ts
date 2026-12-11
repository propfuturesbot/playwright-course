import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the brief toast goes away', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/dialogs');
  await page
    .getByRole('button', { name: 'Show brief toast' })
    .click();

  const toasts = page.getByRole('status', {
    name: 'Notifications',
  });
  const toast = toasts.getByText('Copied to clipboard');
  await expect(toast).toBeVisible();

  // Both lines keep checking until the toast has gone.
  await expect(toast).toBeHidden();
  await expect(toasts).not.toContainText('Copied to clipboard');
});

test('the report spinner goes away', async ({ page }) => {
  await page.goto('http://localhost:4100/dashboard');

  const spinner = page.getByRole('progressbar', {
    name: 'Loading sales report',
  });
  await expect(spinner).toBeHidden();
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
