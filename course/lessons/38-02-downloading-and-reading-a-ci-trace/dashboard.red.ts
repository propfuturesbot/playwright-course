import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// The red version. It reads the badge once, at the moment the
// page opens, while the sales report is still loading.
test('the sales report is ready', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');

  const status = page.getByTestId('report-status');
  expect(await status.textContent()).toBe('Report status: Ready');
});
