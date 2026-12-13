import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// One worker for this file (no fullyParallel here), and one
// retry, so we can watch what a failure does to the worker.
test.describe.configure({ mode: 'default', retries: 1 });

test.beforeAll(async ({}, testInfo) => {
  console.log(`beforeAll in worker ${testInfo.workerIndex}`);
});

test.beforeEach(async ({ page }, testInfo) => {
  console.log(
    `${testInfo.title}: worker ${testInfo.workerIndex},` +
      ` retry ${testInfo.retry}`,
  );
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
});

test('customers', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});

test('orders', async ({ page }, testInfo) => {
  if (testInfo.retry === 0) {
    // PLANTED for this lecture: on the first attempt the
    // page's API calls answer 503 (Orderly's fault switch).
    await page.addInitScript(() =>
      localStorage.setItem('orderly.fail', '503'),
    );
  }
  await page.goto('/orders');
  await expect(
    page.getByRole('row', { name: /ORD-1040/ }),
  ).toBeVisible();
});

test('tasks', async ({ page }) => {
  await page.goto('/tasks');
  await expect(
    page.getByRole('heading', { name: 'Tasks' }),
  ).toBeVisible();
});
