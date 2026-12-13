import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// REPORTER_DEMO=1 adds a failing and a flaky test, so each
// reporter has something to show. Without it they are skipped.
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

test('customers can be searched', async ({ page }) => {
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Abbot');
  await expect(page.getByText('Showing')).toHaveText(
    'Showing 1 to 5 of 5 customers',
  );
});

test('open orders count', {
  tag: '@dashboard',
  annotation: { type: 'issue', description: 'ORD-482' },
}, async ({ page }) => {
  test.skip(!demo, 'Only with REPORTER_DEMO=1');
  await page.goto('/dashboard');
  // Seeded: 16. Expecting 17 makes this test fail on purpose.
  await expect(
    page.getByRole('group', { name: 'Open orders' }),
  ).toContainText('17');
});

test('tasks due count', async ({ page }) => {
  test.skip(!demo, 'Only with REPORTER_DEMO=1');
  // Fails on the first attempt only: a stand-in for a flaky
  // test, so the run shows a pass on retry.
  expect(test.info().retry, 'first attempt fails').toBe(1);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Tasks due' }),
  ).toContainText('6');
});
