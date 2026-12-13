import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Before (timing): reads the badge once, the moment the page
// opens. The report takes seconds, so the text is still Running.
test('the sales report is ready', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  const status = page.getByTestId('report-status');
  expect(await status.textContent()).toBe('Report status: Ready');
});
