import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
});

test('the customers page opens', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Customers', level: 1 }),
  ).toBeVisible();
});

test('the first page counts all customers', async ({ page }) => {
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
});
