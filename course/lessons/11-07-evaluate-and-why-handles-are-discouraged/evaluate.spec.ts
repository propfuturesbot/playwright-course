import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/dashboard');
});

test('read a value only the browser knows', async ({ page }) => {
  const width = await page.evaluate(() => window.innerWidth);
  expect(width).toBe(1280);
});

test('switch on a fault, see the error state', async ({ page }) => {
  // Orderly sends this header on its own API calls when the
  // key is in localStorage. No user action can set it.
  const key = 'orderly.fail';
  await page.evaluate(
    ([name, value]) => localStorage.setItem(name, value),
    [key, '503'],
  );
  await page.reload();

  await expect(
    page.getByRole('alert').filter({ hasText: 'Sales report' }),
  ).toContainText('Sales report failed to load');

  const stored = await page.evaluate(
    (name) => localStorage.getItem(name),
    key,
  );
  expect(stored).toBe('503');
});

test('read the heading with a locator', async ({ page }) => {
  // A locator finds the element again on every use.
  const heading = page.getByRole('heading', { level: 1 });
  await page.reload();
  await expect(heading).toHaveText('Dashboard');
});
