import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the slow dashboard, made even slower', async ({ page }) => {
  // Orderly's switch: every API call of the app now takes one
  // second longer. The test does not change.
  await page.addInitScript(() => {
    window.localStorage.setItem('orderly.delay', '1000');
  });
  await page.goto('http://localhost:4100/dashboard');

  await expect(
    page.getByRole('progressbar', { name: 'Loading sales report' }),
  ).toBeVisible();
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
});

test('expect.poll for a value that changes', async ({ page }) => {
  // The report status says "running" for about 4 seconds.
  await expect
    .poll(
      async () => {
        const response = await page.request.get(
          'http://localhost:4100/api/reports/status',
        );
        const body = await response.json();
        return body.status;
      },
      { timeout: 10_000 },
    )
    .toBe('ready');
});
