import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('dashboard shows 60 customers', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Customers' }),
  ).toContainText('60');
});

test('orders table lists the seeded orders', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('link', { name: 'ORD-1040' }),
  ).toBeVisible();
});

test('customers can be searched', async ({ page }) => {
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Abbot');
  await expect(page.getByText('Showing')).toHaveText(
    'Showing 1 to 5 of 5 customers',
  );
});
