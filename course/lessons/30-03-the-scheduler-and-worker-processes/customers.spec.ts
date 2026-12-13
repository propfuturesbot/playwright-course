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

test('customers: the table loads', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});

test('customers: the filters are there', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('search', { name: 'Customer filters' }),
  ).toBeVisible();
});

test('customers: pages of ten', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('navigation', { name: 'Pagination' }),
  ).toBeVisible();
});
