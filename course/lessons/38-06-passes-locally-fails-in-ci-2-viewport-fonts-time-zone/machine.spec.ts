import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// After (viewport): the window size is part of the test.
test.use({ viewport: { width: 1280, height: 720 } });

test('the store shows Sign in', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Sign in' }),
  ).toBeVisible();
});

// After (time zone): Orderly shows dates in UTC, so the test
// formats the expected date in UTC too, on every machine.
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
    timeZone: 'UTC',
  });
  const row = page.getByRole('row', { name: /ORD-1040/ });
  await expect(row.getByTitle(due)).toBeVisible();
});
