import { test, expect } from '@playwright/test';

// Every request in this file carries the token. Without
// ORDERLY_TOKEN set, we sign in once to get a fresh one.
test.use({
  extraHTTPHeaders: async ({ playwright, baseURL }, use) => {
    let token = process.env.ORDERLY_TOKEN;
    if (!token) {
      const api = await playwright.request.newContext({ baseURL });
      const login = await api.post('/api/auth/login', {
        data: {
          email: 'viewer@orderly.test',
          password: 'orderly123',
        },
      });
      token = (await login.json()).token as string;
      await api.dispose();
    }
    await use({ Authorization: `Bearer ${token}` });
  },
});

test('who am I', async ({ request }) => {
  const response = await request.get('/api/me');

  await expect(response).toBeOK();
  const me = await response.json();
  expect(me.user.email).toBe('viewer@orderly.test');
  expect(me.workspace.name).toBe('Demo Company');
});

test('one call can change a header', async ({ request }) => {
  const response = await request.get('/api/me', {
    headers: { Authorization: 'Bearer not-a-real-token' },
  });

  expect(response.status()).toBe(401);
});
