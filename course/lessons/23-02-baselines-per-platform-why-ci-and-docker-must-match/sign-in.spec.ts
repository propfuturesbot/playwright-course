import { test, expect } from '@playwright/test';

test('the sign-in page looks the same', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
  await page.mouse.move(-1, -1);
  await expect(page).toHaveScreenshot('sign-in.png');
});
