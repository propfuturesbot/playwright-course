import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// For the slow dashboard only: wait up to 10 seconds.
const slowExpect = expect.configure({ timeout: 10_000 });

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/dashboard');
});

test('one assertion with its own timeout', async ({ page }) => {
  const report = page.getByRole('table', {
    name: 'Sales by category',
  });
  await expect(report).toBeVisible({ timeout: 10_000 });
});

test('a slowExpect for the slow parts', async ({ page }) => {
  await slowExpect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
  );

  // Everything else keeps the 5 second default.
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
