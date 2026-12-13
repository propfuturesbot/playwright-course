import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('Copy email puts the address on the clipboard', async ({
  page,
  context,
}) => {
  await context.grantPermissions([
    'clipboard-read',
    'clipboard-write',
  ]);
  await page.goto('/customers/cus_001');
  await page.getByRole('button', { name: 'Copy email' }).click();

  const copied = await page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  expect(copied).toBe('avery.abbot@example.test');
});

test('a stored theme changes the page', async ({ page }) => {
  await page.goto('/dashboard');
  await page.localStorage.setItem('orderly.theme', 'dark');
  await page.reload();

  await expect(
    page.getByRole('radio', { name: 'Dark theme' }),
  ).toBeChecked();
  expect(await page.localStorage.getItem('orderly.theme'))
    .toBe('dark');
});

test('session storage is not in the storage state', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard');
  await page.localStorage.setItem('orderly.theme', 'dark');
  await page.sessionStorage.setItem('draft', 'ORD-1040');

  expect(await page.sessionStorage.items()).toEqual([
    { name: 'draft', value: 'ORD-1040' },
  ]);

  // Cookies and local storage are saved; session storage is not.
  const state = await context.storageState();
  const saved = JSON.stringify(state);
  expect(saved).toContain('orderly.theme');
  expect(saved).not.toContain('ORD-1040');
});
