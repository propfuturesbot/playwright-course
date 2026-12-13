import { test, expect } from '@playwright/test';

type Customer = {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  status: 'active' | 'inactive' | 'lead';
  tier: 'standard' | 'gold' | 'platinum';
  version: number;
};

type CustomerList = { items: Customer[]; total: number };

const auth = { Authorization: '' };

test.beforeEach(async ({ request }) => {
  const login = await request.post('/api/auth/login', {
    data: { email: 'viewer@orderly.test', password: 'orderly123' },
  });
  auth.Authorization = `Bearer ${(await login.json()).token}`;
});

test('status, headers and body', async ({ request }) => {
  const response = await request.get('/api/customers/cus_001', {
    headers: auth,
  });

  await expect(response).toBeOK();
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe(
    'application/json',
  );
  expect(response.headers()['etag']).toBe('"1"');

  const body = await response.json();
  expect(body).toMatchObject({
    id: 'cus_001',
    name: 'Avery Abbot',
    company: 'Bluefern Supply',
    country: 'US',
  });
});

test('a list contains the customer', async ({ request }) => {
  const response = await request.get('/api/customers', {
    headers: auth,
  });
  await expect(response).toBeOK();

  const body = await response.json();
  expect(body.items).toContainEqual(
    expect.objectContaining({
      id: 'cus_001',
      email: 'avery.abbot@example.test',
    }),
  );
});

test('typed json: the editor knows the fields', async ({
  request,
}) => {
  const response = await request.get<CustomerList>(
    '/api/customers',
    { headers: auth, params: { status: 'lead' } },
  );
  await expect(response).toBeOK();

  const list = await response.json();
  expect(list.total).toBe(12);
  for (const customer of list.items) {
    expect(customer.status).toBe('lead');
  }
});

test('toBeOK on a refusal', async ({ request }) => {
  // A wrong token: the server answers 401.
  const response = await request.get('/api/customers/cus_001', {
    headers: { Authorization: 'Bearer expired-token' },
  });

  await expect(response).not.toBeOK();
  expect(response.status()).toBe(401);
});
