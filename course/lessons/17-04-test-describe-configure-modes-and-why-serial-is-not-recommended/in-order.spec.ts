import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Opts this file out of fullyParallel: its tests run in order
// in one worker. A failure does not skip the tests after it.
test.describe.configure({ mode: 'default' });

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the dashboard opens', async ({ page }, testInfo) => {
  console.log(`dashboard in worker ${testInfo.workerIndex}`);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the customers page opens', async ({ page }, testInfo) => {
  console.log(`customers in worker ${testInfo.workerIndex}`);
  await page.goto('/customers');
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
