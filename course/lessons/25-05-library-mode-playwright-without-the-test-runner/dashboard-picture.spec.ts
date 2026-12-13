import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// The same steps as a test: fixtures, a real assertion, cleanup.
test('the dashboard report loads', async ({ page }, testInfo) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible({ timeout: 10_000 });
  await page.screenshot({
    path: testInfo.outputPath('dashboard.png'),
    fullPage: true,
  });
});
