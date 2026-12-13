import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Before (viewport): passes only where the window is wide.
// Below 900 pixels the store header hides its Sign in link.
test('the store shows Sign in', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Sign in' }),
  ).toBeVisible();
});

// Before (time zone): the expected date is formatted in the
// time zone of the machine running the test.
test('ORD-1040 shows its due date', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders');
  const due = new Date('2026-01-15').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const row = page.getByRole('row', { name: /ORD-1040/ });
  await expect(row.getByTitle(due)).toBeVisible();
});
