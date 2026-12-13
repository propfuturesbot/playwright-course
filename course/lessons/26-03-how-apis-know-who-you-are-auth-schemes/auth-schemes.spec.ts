import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

// The UI: signing in leaves a session cookie in the browser.
test('the UI: a wristband cookie', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await page.goto('/login');
  await page.getByLabel('Email').fill(users.admin.email);
  await page.getByLabel('Password').fill(users.admin.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/dashboard');

  const cookies = await page.context().cookies();
  const session = cookies.find((c) => c.name === 'orderly_session');
  console.log(session?.name, 'httpOnly:', session?.httpOnly);
  expect(session?.httpOnly).toBe(true);

  // page.request shares the browser's cookies: no header needed.
  const me = await page.request.get('/api/me');
  expect(me.status()).toBe(200);
});

// The API: a bearer token in the Authorization header.
test('the API: a ticket on every call', async ({ request }) => {
  const users = await createWorkspace(request);

  const without = await request.get('/api/customers');
  console.log('no token:', without.status());
  expect(without.status()).toBe(401);

  const withToken = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  console.log('admin token:', withToken.status());
  expect(withToken.status()).toBe(200);
});

// Who you are is not what you may do: a viewer cannot create.
test('a viewer gets 403 Forbidden', async ({ request }) => {
  const users = await createWorkspace(request);

  const created = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
    data: { name: 'Ada Viewer', email: 'ada@example.test' },
  });
  console.log('viewer creates a customer:', created.status());
  expect(created.status()).toBe(403);
});
