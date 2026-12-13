import { test, expect } from '@playwright/test';

// Written by an agent from the prompt "write API tests for
// GET /api/customers paging". It never opened /api/openapi.json.
test('page 2 of the customers list, 20 per page', async ({
  request,
}) => {
  const res = await request.post('/api/test/workspaces');
  const { token } = (await res.json()).users.manager;
  const headers = { Authorization: `Bearer ${token}` };

  const response = await request.get('/api/customers', {
    headers,
    params: { page: 2, pageSize: 20 },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.items).toHaveLength(20);
  expect(body.total).toBe(60);
});
