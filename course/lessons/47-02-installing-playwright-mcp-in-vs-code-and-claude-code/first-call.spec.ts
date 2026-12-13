import { test, expect } from '@playwright/test';

// The answer the agent must give after its first browser_navigate:
// the title of Orderly's sign-in page.
test('the title the agent reports', async ({ page }) => {
  await page.goto('/login');

  await expect(page).toHaveTitle('Sign in · Orderly');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});
