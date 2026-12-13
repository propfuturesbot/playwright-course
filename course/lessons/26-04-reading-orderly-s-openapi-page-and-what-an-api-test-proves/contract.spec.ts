import { test, expect } from '@playwright/test';

// The contract: Orderly's OpenAPI document.
test('the contract lists the customers endpoint', async ({
  request,
}) => {
  const response = await request.get('/api/openapi.json');
  await expect(response).toBeOK();

  const doc = await response.json();
  expect(doc.openapi).toBe('3.1.0');

  const list = doc.paths['/api/customers'].get;
  const names = list.parameters.map(
    (p: { name: string }) => p.name,
  );
  expect(names).toEqual(
    expect.arrayContaining(['page', 'pageSize', 'sort', 'q']),
  );
  expect(Object.keys(list.responses)).toEqual([
    '200',
    '401',
    '422',
  ]);
});

// The same call Swagger UI made, sent once from a test.
test('send the customers call once', async ({ request }) => {
  const login = await request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  const { token } = await login.json();

  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${token}` },
    params: { pageSize: 10 },
  });
  await expect(response).toBeOK();
  const body = await response.json();
  expect(body.total).toBe(60);
  expect(body.items).toHaveLength(10);
});

// A rule the UI never lets you reach: a page size of 11.
test('the API refuses what the form never sends', async ({
  request,
}) => {
  const login = await request.post('/api/auth/login', {
    data: { email: 'viewer@orderly.test', password: 'orderly123' },
  });
  const { token } = await login.json();

  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${token}` },
    params: { pageSize: 11 },
  });
  expect(response.status()).toBe(422);
  expect(await response.json()).toEqual({
    error: {
      code: 'validation_error',
      message: 'Validation failed.',
      fields: { pageSize: 'Page size must be 10, 25 or 50.' },
    },
  });
});
