import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('x-orderly-fail makes an API call fail', async ({
  request,
}) => {
  const response = await request.get('/api/health', {
    headers: { 'x-orderly-fail': '503' },
  });
  expect(response.status()).toBe(503);
  expect((await response.json()).error.code).toBe(
    'forced_failure',
  );

  // Only /api listens to the switches.
  const notApi = await request.get('/login', {
    headers: { 'x-orderly-fail': '503' },
  });
  await expect(notApi).toBeOK();
});

test('x-orderly-delay slows an API call down', async ({
  request,
}) => {
  const started = Date.now();
  const response = await request.get('/api/health', {
    headers: { 'x-orderly-delay': '1500' },
  });
  await expect(response).toBeOK();
  expect(Date.now() - started).toBeGreaterThanOrEqual(1500);
});

test('the UI forwards the switch from localStorage', async ({
  page,
}) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  await page.addInitScript(() => {
    localStorage.setItem('orderly.fail', '500');
  });
  await page.goto('/customers');
  await expect(page.getByRole('alert')).toContainText(
    'Customers failed to load',
  );

  // Switch it off and try again: the data comes back.
  await page.evaluate(() => {
    localStorage.removeItem('orderly.fail');
  });
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
});
