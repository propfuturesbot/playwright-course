import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/customers');
});

test('often the screen is all you need', async ({ page }) => {
  await page.getByRole('link', { name: 'Dashboard' }).click();

  await expect(
    page.getByRole('progressbar', { name: 'Loading sales report' }),
  ).toBeVisible();
  // The report takes about 3 seconds; the assertion waits.
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});

test('wait for a response: start, act, then await', async ({
  page,
}) => {
  // 1. Start waiting. No await here.
  const ratesPromise = page.waitForResponse('**/api/widgets/rates');
  // 2. Do the thing that sends the request.
  await page.getByRole('link', { name: 'Dashboard' }).click();
  // 3. Now await the response.
  const rates = await ratesPromise;

  expect(rates.status()).toBe(200);
  const body = await rates.json();
  expect(body.base).toBe('USD');
});

test('a regex, and a predicate function', async ({ page }) => {
  const statusPromise = page.waitForResponse(
    /\/api\/reports\/status$/,
  );
  const reportPromise = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/reports/sales') &&
      response.status() === 200,
  );
  await page.getByRole('link', { name: 'Dashboard' }).click();

  await statusPromise;
  const report = await reportPromise;
  const body = await report.json();
  expect(body.rows).toHaveLength(4);
});
