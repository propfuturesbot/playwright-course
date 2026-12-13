import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// BREAK=1 makes one test fail on purpose, so three runs in a
// row give the history a pass, a failure and a pass again.
const openOrders = process.env.BREAK ? '17' : '16';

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

test('open orders count', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Open orders' }),
  ).toContainText(openOrders);
});

test('orders table lists the seeded orders', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('link', { name: 'ORD-1040' }),
  ).toBeVisible();
});
