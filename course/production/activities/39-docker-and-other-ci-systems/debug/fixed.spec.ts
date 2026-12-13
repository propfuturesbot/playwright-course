import { test, expect } from '@playwright/test';

// The smoke set that runs against a preview deployment. The config's
// baseURL is the address under test (PLAYWRIGHT_TEST_BASE_URL there).
test('a user can sign in and see the dashboard', {
  tag: '@smoke',
}, async ({ page, request }) => {
  // A fresh workspace, so the test is safe on a shared deployment.
  const created = await request.post(
    '/api/test/workspaces', // relative: follows baseURL
  );
  const { users } = await created.json();
  const login = await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
  expect(login.status()).toBe(200);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
