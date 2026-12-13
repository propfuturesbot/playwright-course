import { test, expect } from '@playwright/test';

// No password and no code here: the saved state is enough.
test('starts signed in as the 2FA user', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByText('totp@orderly.test')).toBeVisible();
});
