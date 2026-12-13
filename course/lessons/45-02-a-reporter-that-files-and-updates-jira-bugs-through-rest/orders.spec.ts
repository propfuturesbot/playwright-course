import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// REPORTER_DEMO=1 adds a test that fails on purpose, so the
// reporter has a failure to file. Without it, it is skipped.
const demo = !!process.env.REPORTER_DEMO;

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('orders table lists the seeded orders', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('link', { name: 'ORD-1040' }),
  ).toBeVisible();
});

test('open orders count', {
  annotation: {
    type: 'issue',
    description:
      'https://orderly-course.atlassian.net/browse/ORD-12',
  },
}, async ({ page }) => {
  test.skip(!demo, 'Only with REPORTER_DEMO=1');
  await page.goto('/dashboard');
  // Seeded: 16. Expecting 17 makes this test fail on purpose.
  await expect(
    page.getByRole('group', { name: 'Open orders' }),
  ).toContainText('17');
});
