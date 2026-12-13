import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

// A fresh workspace per test, so creates and deletes are ours.
let auth: { Authorization: string };

test.beforeEach(async ({ request }) => {
  const users = await createWorkspace(request);
  auth = { Authorization: `Bearer ${users.admin.token}` };
});

test('POST with data sends JSON', async ({ request }) => {
  const response = await request.post('/api/customers', {
    headers: auth,
    data: { name: 'Robin Vale', email: 'robin@example.test' },
  });

  expect(response.status()).toBe(201);
  expect(response.headers()['location']).toBe(
    '/api/customers/cus_061',
  );
});

test('POST with form is the wrong packaging here', async ({
  request,
}) => {
  const response = await request.post('/api/customers', {
    headers: auth,
    form: { name: 'Robin Vale', email: 'robin@example.test' },
  });

  // Orderly's contract takes JSON only.
  expect(response.status()).toBe(415);
  expect((await response.json()).error.code).toBe(
    'unsupported_media_type',
  );
});

test('POST with multipart uploads a file', async ({ request }) => {
  const response = await request.post(
    '/api/customers/cus_002/attachments',
    {
      headers: auth,
      multipart: {
        files: {
          name: 'contract.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('Signed on 15 January.'),
        },
      },
    },
  );

  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.items[0]).toMatchObject({
    fileName: 'contract.txt',
    mimeType: 'text/plain',
    size: 21,
  });
});

test('GET with params builds the query', async ({ request }) => {
  const response = await request.get('/api/customers', {
    headers: auth,
    params: { page: 2, pageSize: 25, sort: 'company' },
  });

  await expect(response).toBeOK();
  expect(response.url()).toContain(
    '/api/customers?page=2&pageSize=25&sort=company',
  );
  const body = await response.json();
  expect(body.page).toBe(2);
  expect(body.items).toHaveLength(25);
});

test('PUT changes, DELETE removes', async ({ request }) => {
  const put = await request.put('/api/customers/cus_030', {
    headers: auth,
    data: { tier: 'gold' },
  });
  await expect(put).toBeOK();
  expect((await put.json()).tier).toBe('gold');

  const del = await request.delete('/api/customers/cus_030', {
    headers: auth,
  });
  await expect(del).toBeOK();

  const gone = await request.get('/api/customers/cus_030', {
    headers: auth,
  });
  expect(gone.status()).toBe(404);
});

test('PATCH is not in the contract', async ({ request }) => {
  const response = await request.patch('/api/customers/cus_030', {
    headers: auth,
    data: { tier: 'gold' },
  });

  // Orderly updates with PUT; PATCH has no route.
  expect(response.status()).toBe(404);
});
