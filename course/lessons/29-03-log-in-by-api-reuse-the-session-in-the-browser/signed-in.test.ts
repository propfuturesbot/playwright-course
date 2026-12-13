import { test, expect } from '@playwright/test';

test('opens straight on the dashboard', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page).toHaveURL('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the customers page needs no login either', async ({
  page,
}) => {
  await page.goto('/customers');

  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});

test('the browser holds the session cookie', async ({
  context,
}) => {
  const cookies = await context.cookies();
  expect(cookies.map((c) => c.name)).toContain('orderly_session');
});
