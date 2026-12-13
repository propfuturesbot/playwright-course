import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const admin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

test('one guest: dark theme and the cookie banner', async ({
  page,
}) => {
  await signIn(page, admin);
  // ?consent=ask makes Orderly show its cookie banner.
  await page.goto('/dashboard?consent=ask');
  await page.getByRole('button', { name: 'Accept all' }).click();
  await page.getByRole('radio', { name: 'Dark theme' }).check();

  const theme = await page.evaluate(() =>
    localStorage.getItem('orderly.theme'),
  );
  const names = (await page.context().cookies()).map((c) => c.name);
  console.log(`first test: theme ${theme}, cookies ${names}`);
  expect(theme).toBe('dark');
  expect(names).toContain('orderly_consent');
});

test('the next guest gets a fresh room', async ({ page }) => {
  const names = (await page.context().cookies()).map((c) => c.name);
  console.log(`second test starts with cookies: [${names}]`);
  expect(names).toEqual([]);

  await signIn(page, admin);
  await page.goto('/dashboard?consent=ask');
  await expect(
    page.getByRole('region', { name: 'Cookie consent' }),
  ).toBeVisible();
  const theme = await page.evaluate(() =>
    localStorage.getItem('orderly.theme'),
  );
  console.log(`second test: theme ${theme}`);
  expect(theme).toBeNull();
});

test('two contexts in one browser', async ({ browser }) => {
  const adminContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  const guestPage = await guestContext.newPage();

  // Only the admin context gets a session cookie.
  await signIn(adminPage, admin);
  await adminPage.goto('/dashboard');
  await guestPage.goto('/dashboard');

  await expect(adminPage).toHaveURL(/\/dashboard$/);
  await expect(guestPage).toHaveURL(/\/login/);
  await adminContext.close();
  await guestContext.close();
});
