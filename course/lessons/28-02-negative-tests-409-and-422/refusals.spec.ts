import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

let auth: { Authorization: string };

test.beforeEach(async ({ request }) => {
  const users = await createWorkspace(request);
  auth = { Authorization: `Bearer ${users.admin.token}` };
});

const valid = { name: 'Robin Vale', email: 'robin@example.test' };

const invalid = [
  {
    why: 'no name',
    body: { email: valid.email },
    field: 'name',
    message: 'Name is required.',
  },
  {
    why: 'bad email',
    body: { ...valid, email: 'not-an-email' },
    field: 'email',
    message: 'Enter a valid email address.',
  },
  {
    why: 'three-letter country',
    body: { ...valid, country: 'USA' },
    field: 'country',
    message: 'Country must be a two-letter code.',
  },
  {
    why: 'unknown tier',
    body: { ...valid, tier: 'diamond' },
    field: 'tier',
    message: 'Tier must be standard, gold or platinum.',
  },
  {
    why: 'notes too long',
    body: { ...valid, notes: 'x'.repeat(501) },
    field: 'notes',
    message: 'Notes must be at most 500 characters.',
  },
];

for (const { why, body, field, message } of invalid) {
  test(`422 for ${why}`, async ({ request }) => {
    const response = await request.post('/api/customers', {
      headers: auth,
      data: body,
    });

    expect(response.status()).toBe(422);
    expect(await response.json()).toEqual({
      error: {
        code: 'validation_error',
        message: 'Validation failed.',
        fields: { [field]: message },
      },
    });
  });
}

test('409 for an email already in the workspace', async ({
  request,
}) => {
  const first = await request.post('/api/customers', {
    headers: auth,
    data: valid,
  });
  expect(first.status()).toBe(201);

  // Same email, other letter case: still the same customer.
  const second = await request.post('/api/customers', {
    headers: auth,
    data: { ...valid, email: 'ROBIN@example.test' },
  });
  expect(second.status()).toBe(409);
  const { error } = await second.json();
  expect(error.code).toBe('duplicate_email');
  expect(error.fields.email).toBe(
    'A customer with this email already exists.',
  );
});
