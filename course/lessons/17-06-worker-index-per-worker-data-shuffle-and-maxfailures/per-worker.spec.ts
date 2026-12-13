import { test, expect } from './worker-workspace';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page, workerUsers }) => {
  await signIn(page, workerUsers.admin);
});

test('the header names this worker', async ({
  page,
}, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('workspace-name')).toHaveText(
    `Worker ${testInfo.parallelIndex}`,
  );
});

test('a customer only this test uses', async ({
  page,
}, testInfo) => {
  // testId is unique per test, so the email is too.
  const email = `${testInfo.testId}@example.test`;
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText(email)).toBeVisible();
});

test('the customers page opens', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});

test('the orders page opens', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('heading', { name: 'Orders' }),
  ).toBeVisible();
});
