import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
});

test('wait for the slow sales report (glob)', async ({ page }) => {
  // Start waiting first, then do what triggers the request.
  const reportPromise = page.waitForResponse(
    '**/api/reports/sales',
  );
  await page.getByRole('link', { name: 'Dashboard' }).click();
  const response = await reportPromise;

  expect(response.status()).toBe(200);
  const report = await response.json();
  expect(report.rows).toHaveLength(4);
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});

test('the same wait with a regular expression', async ({
  page,
}) => {
  const reportPromise = page.waitForResponse(
    /\/api\/reports\/sales$/,
  );
  await page.getByRole('link', { name: 'Dashboard' }).click();
  const response = await reportPromise;

  expect(response.ok()).toBe(true);
});

test('wait until the polled status says ready', async ({
  page,
}) => {
  // A predicate: the first status response whose body is ready.
  const readyPromise = page.waitForResponse(
    async (response) =>
      response.url().includes('/api/reports/status') &&
      (await response.json()).status === 'ready',
  );
  await page.getByRole('link', { name: 'Dashboard' }).click();
  await readyPromise;

  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
  );
});
