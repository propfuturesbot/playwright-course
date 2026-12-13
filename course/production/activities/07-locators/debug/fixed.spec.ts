import { test, expect } from '@playwright/test';

test('open the actions menu of Blake Birch', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  // Say which row we mean, then find the button inside it.
  const row = page
    .getByRole('row')
    .filter({ hasText: 'Blake Birch' });
  await row.getByRole('button', { name: 'Actions for' }).click();

  const menu = page.getByRole('menu', {
    name: 'Actions for Blake Birch',
  });
  await expect(
    menu.getByRole('menuitem', { name: 'Delete' }),
  ).toBeVisible();
});
