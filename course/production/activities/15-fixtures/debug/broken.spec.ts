import { test as base, expect } from '@playwright/test';

type Shop = { headers: Record<string, string> };
// "A fresh, seeded Orderly workspace for every test."
const test = base.extend<object, { shop: Shop }>({
  shop: [async ({ playwright }, use, workerInfo) => {
    const api = await playwright.request.newContext({
      baseURL: workerInfo.project.use.baseURL,
    });
    const { users } = await (await api.post('/api/test/workspaces')).json();
    const headers = { Authorization: `Bearer ${users.admin.token}` };
    await use({ headers });
    await api.delete('/api/test/workspace', { headers });
    await api.dispose();
  }, { scope: 'worker' }],
});

test.describe.configure({ mode: 'default' }); // in order, one worker

test('add a customer', async ({ shop, request }) => {
  const response = await request.post('/api/customers', {
    headers: shop.headers,
    data: { name: 'Noa Quill', email: 'noa.quill@example.test' },
  });
  expect(response.status()).toBe(201);
});

test('a fresh shop has the 60 seed customers', async ({ shop, request }) => {
  const response = await request.get('/api/customers', { headers: shop.headers });
  expect((await response.json()).total).toBe(60);
});
