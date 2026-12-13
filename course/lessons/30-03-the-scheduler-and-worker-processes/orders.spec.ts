import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Each worker process has its own copy of this variable.
let testsInThisWorker = 0;

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
});

test.afterEach(async ({}, testInfo) => {
  testsInThisWorker += 1;
  console.log(
    `${testInfo.title}: worker ${testInfo.workerIndex},` +
      ` parallel ${testInfo.parallelIndex},` +
      ` test ${testsInThisWorker} in this worker`,
  );
});

test('orders: the heading shows', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('heading', { name: 'Orders', level: 1 }),
  ).toBeVisible();
});

test('orders: the table loads', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('table', { name: 'Orders' }),
  ).toBeVisible();
});

test('orders: one order opens', async ({ page }) => {
  await page.goto('/orders');
  await page.getByRole('link', { name: 'ORD-1040' }).click();
  await expect(
    page.getByRole('heading', { name: 'Order ORD-1040' }),
  ).toBeVisible();
});
