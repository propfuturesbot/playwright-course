import { test, expect } from '@framework/fixtures';

test('the customers API lists customers @api', async ({
  request,
  users,
}) => {
  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  expect(response.status()).toBe(200);
});
