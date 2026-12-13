import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// The fix the trace pointed to: an assertion that retries until
// the report is ready. The report takes about 4 to 5 seconds,
// so this one assertion gets 10.
test('the sales report is ready', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');

  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
