import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// REPORTER_DEMO=1 turns on one failing test, so both reports
// have the same failure to show. Without it, it is skipped.
const demo = !!process.env.REPORTER_DEMO;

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

test('open orders count', async ({ page }) => {
  test.skip(!demo, 'Only with REPORTER_DEMO=1');
  await page.goto('/dashboard');
  // Seeded: 16. Expecting 17 makes this test fail on purpose.
  await expect(
    page.getByRole('group', { name: 'Open orders' }),
  ).toContainText('17');
});
