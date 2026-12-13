import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

let auth: { Authorization: string };

test.beforeEach(async ({ request }) => {
  const { admin } = await createWorkspace(request);
  // A request header: the bearer token says who is asking.
  auth = { Authorization: `Bearer ${admin.token}` };
});

// GET asks for data. No body goes out; one comes back.
test('GET the customer list: 200 OK', async ({ request }) => {
  const response = await request.get('/api/customers', {
    headers: auth,
    params: { page: 1, pageSize: 10 },
  });

  console.log('GET', response.url());
  console.log(response.status(), response.statusText());
  console.log('content-type:', response.headers()['content-type']);
  expect(response.status()).toBe(200);

  const body = await response.json();
  console.log('items:', body.items.length, 'total:', body.total);
  expect(body.items[0].name).toBe('Avery Abbot');
});

// POST sends a body. An empty one is the client's mistake.
test('POST an empty customer: 422', async ({ request }) => {
  const response = await request.post('/api/customers', {
    headers: auth,
    data: {},
  });

  console.log('POST', response.url());
  console.log(response.status(), response.statusText());
  expect(response.status()).toBe(422);

  const { error } = await response.json();
  console.log(error.fields);
  expect(error.fields).toHaveProperty('name');
  expect(error.fields).toHaveProperty('email');
});

// No token in the headers: the server does not know us.
test('GET without the header: 401', async ({ request }) => {
  const response = await request.get('/api/customers');
  console.log(response.status(), response.statusText());
  expect(response.status()).toBe(401);
});
