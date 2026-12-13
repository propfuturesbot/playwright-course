import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

// The API test: no page, no browser window. The `request`
// fixture sends HTTP calls straight to Orderly's REST API.
test('create a customer through the API', async ({ request }) => {
  const { admin } = await createWorkspace(request);
  const auth = { Authorization: `Bearer ${admin.token}` };

  const created = await request.post('/api/customers', {
    headers: auth,
    data: {
      name: 'Noor Haddad',
      email: 'noor.haddad@example.test',
    },
  });
  expect(created.status()).toBe(201);
  const customer = await created.json();

  const read = await request.get(`/api/customers/${customer.id}`, {
    headers: auth,
  });
  await expect(read).toBeOK();
  expect(await read.json()).toMatchObject({
    name: 'Noor Haddad',
    email: 'noor.haddad@example.test',
  });
});
