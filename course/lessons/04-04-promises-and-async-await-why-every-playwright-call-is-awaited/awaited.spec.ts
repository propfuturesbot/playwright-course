import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
});

// A promise is a buzzer: you get it now, the result later.
test('a Playwright call returns a promise', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();

  const buzzer = page.title();
  expect(buzzer).toBeInstanceOf(Promise);

  // await waits for the buzzer to go off.
  const title = await buzzer;
  expect(title).toBe('Customers · Orderly');
});

test('await the click before reading the URL', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'New customer' }).click();

  // page.url() is a plain value: no await, and no retry.
  expect(page.url()).toContain('/customers/new');
  // An async assertion waits and retries, so it needs await.
  await expect(
    page.getByRole('heading', { name: 'New customer' }),
  ).toBeVisible();
});
