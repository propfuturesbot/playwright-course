import { test, expect } from '@playwright/test';

// Secrets come from the environment, not from the code.
const email = process.env.ORDERLY_EMAIL ?? 'admin@orderly.test';
const password = process.env.ORDERLY_PASSWORD ?? 'orderly123';

test('sign in on the configured Orderly', async ({
  page,
  baseURL,
}) => {
  console.log(`baseURL: ${baseURL}, user: ${email}`);
  await page.goto('/login');
  expect(page.url()).toBe(`${baseURL}/login`);

  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page
    .getByRole('textbox', { name: 'Password' })
    .fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the customers page opens', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email, password },
  });
  await page.goto('/customers');
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
