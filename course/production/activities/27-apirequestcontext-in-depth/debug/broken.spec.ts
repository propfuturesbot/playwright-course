import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'viewer@orderly.test', password: 'orderly123' },
  });
  expect(login.ok()).toBe(true);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

// The API should agree with the browser about who is signed in.
test('the API knows the signed-in viewer', async ({ page, request }) => {
  const response = await request.get('/api/me');

  await expect(response).toBeOK();
  expect((await response.json()).user.email).toBe('viewer@orderly.test');
});
