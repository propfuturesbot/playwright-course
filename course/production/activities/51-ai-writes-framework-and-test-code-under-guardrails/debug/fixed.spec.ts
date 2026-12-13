import { test, expect } from '@playwright/test';

// The contract (/api/openapi.json) allows pageSize 10, 25 or 50.
// Page 2 of 25 is a full page; 20 is a case for a 422 test.
test('page 2 of the customers list, 25 per page', async ({
  request,
}) => {
  const res = await request.post('/api/test/workspaces');
  const { token } = (await res.json()).users.manager;
  const headers = { Authorization: `Bearer ${token}` };

  const response = await request.get('/api/customers', {
    headers,
    params: { page: 2, pageSize: 25 },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body).toMatchObject({ page: 2, pageSize: 25, total: 60 });
  expect(body.items).toHaveLength(25);
});
