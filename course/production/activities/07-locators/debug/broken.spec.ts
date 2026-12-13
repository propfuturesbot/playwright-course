import { test, expect } from '@playwright/test';

test('open the actions menu of Blake Birch', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  // The click failed with "strict mode violation", so a
  // teammate added first() to make the error go away.
  await page
    .getByRole('button', { name: 'Actions for' })
    .first()
    .click();

  const menu = page.getByRole('menu', {
    name: 'Actions for Blake Birch',
  });
  await expect(
    menu.getByRole('menuitem', { name: 'Delete' }),
  ).toBeVisible();
});
