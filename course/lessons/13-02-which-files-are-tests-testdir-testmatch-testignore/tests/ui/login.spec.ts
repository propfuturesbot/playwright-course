import { test, expect } from '@playwright/test';
import { loginPath } from '../helpers/paths';

test('the sign-in page opens', async ({ page }) => {
  await page.goto(loginPath);
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
