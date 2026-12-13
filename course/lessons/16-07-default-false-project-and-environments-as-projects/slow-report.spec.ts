import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// About 4.5 seconds per run: kept out of the default run.
test('the sales report gets ready', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
});
