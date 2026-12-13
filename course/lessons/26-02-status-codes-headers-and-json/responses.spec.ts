import { test, expect } from '@playwright/test';
import {
  createWorkspace,
  type WorkspaceUsers,
} from '../_shared/workspace';

let users: WorkspaceUsers;
const bearer = (token: string) => ({
  Authorization: `Bearer ${token}`,
});

test.beforeEach(async ({ request }) => {
  users = await createWorkspace(request);
});

test('201: the stamp, the label and the letter', async ({
  request,
}) => {
  const response = await request.post('/api/customers', {
    headers: bearer(users.admin.token),
    data: { name: 'Robin Vale', email: 'robin@example.test' },
  });

  // The stamp: a new record exists.
  expect(response.status()).toBe(201);
  // The label: what the body is, and where the record lives.
  const headers = response.headers();
  expect(headers['content-type']).toBe('application/json');
  const body = await response.json();
  expect(headers['location']).toBe(`/api/customers/${body.id}`);
  // The letter: named fields.
  expect(body).toMatchObject({
    name: 'Robin Vale',
    email: 'robin@example.test',
  });
  console.log(response.status(), headers['location']);
});

test('401 and 403: who are you, and are you allowed', async ({
  request,
}) => {
  const nobody = await request.get('/api/customers', {
    headers: bearer('not-a-real-token'),
  });
  expect(nobody.status()).toBe(401);

  const viewer = await request.post('/api/customers', {
    headers: bearer(users.viewer.token),
    data: { name: 'Robin Vale', email: 'robin@example.test' },
  });
  expect(viewer.status()).toBe(403);
  console.log(nobody.status(), viewer.status());
});

test('409 and 422: the error letter names the field', async ({
  request,
}) => {
  const auth = bearer(users.admin.token);
  const valid = { name: 'Robin Vale', email: 'robin@example.test' };
  await request.post('/api/customers', {
    headers: auth,
    data: valid,
  });

  const duplicate = await request.post('/api/customers', {
    headers: auth,
    data: { ...valid, email: 'ROBIN@example.test' },
  });
  expect(duplicate.status()).toBe(409);
  const conflict = await duplicate.json();
  expect(conflict.error.code).toBe('duplicate_email');

  const invalid = await request.post('/api/customers', {
    headers: auth,
    data: { ...valid, tier: 'diamond' },
  });
  expect(invalid.status()).toBe(422);
  expect(await invalid.json()).toEqual({
    error: {
      code: 'validation_error',
      message: 'Validation failed.',
      fields: { tier: 'Tier must be standard, gold or platinum.' },
    },
  });
  console.log(duplicate.status(), conflict.error.code);
});

test('a single record carries an ETag', async ({ request }) => {
  const response = await request.get('/api/customers/cus_001', {
    headers: bearer(users.viewer.token),
  });

  await expect(response).toBeOK();
  expect(response.headers()['etag']).toBe('"1"');
  console.log(response.status(), response.headers()['etag']);
});
