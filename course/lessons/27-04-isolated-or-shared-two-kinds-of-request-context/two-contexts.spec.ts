import { test, expect, request } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  // The session cookie lands in the browser context.
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('page.request shares the browser cookies', async ({
  page,
}) => {
  const response = await page.request.get('/api/me');

  await expect(response).toBeOK();
  expect((await response.json()).user.email).toBe(
    'viewer@orderly.test',
  );
});

test('a new context has its own empty jar', async ({
  baseURL,
}) => {
  const isolated = await request.newContext({ baseURL });
  const response = await isolated.get('/api/me');

  expect(response.status()).toBe(401);
  await isolated.dispose();
});

test('the request fixture is isolated too', async ({
  request,
}) => {
  const response = await request.get('/api/me');

  expect(response.status()).toBe(401);
});
