import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { gql } from './graphql';

let token: string;

test.beforeEach(async ({ request }) => {
  // A fresh workspace, so the mutation changes nobody else's data.
  token = (await createWorkspace(request)).admin.token;
});

test('query customers with variables', async ({ request }) => {
  const { status, body } = await gql(
    request,
    token,
    `query Customers($q: String) {
      customers(q: $q, pageSize: 5) { total items { name } }
    }`,
    { q: 'a' },
  );

  expect(status).toBe(200);
  expect(body.errors).toBeUndefined();
  expect(body.data.customers.items).toHaveLength(5);
  expect(body.data.customers.total).toBeGreaterThan(5);
});

test('a mutation changes the same data', async ({ request }) => {
  const { body } = await gql(
    request,
    token,
    `mutation SetStatus($id: ID!) {
      updateCustomerStatus(id: $id, status: inactive) {
        id status
      }
    }`,
    { id: 'cus_002' },
  );
  expect(body.data.updateCustomerStatus.status).toBe('inactive');

  // The REST API reads the same customer.
  const rest = await request.get('/api/customers/cus_002', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect((await rest.json()).status).toBe('inactive');
});

test('an invalid query still answers 200', async ({ request }) => {
  const { status, body } = await gql(
    request,
    token,
    '{ customers { items { nickname } } }',
  );

  // The status alone would pass. The body says it failed.
  expect(status).toBe(200);
  expect(body.data).toBeUndefined();
  expect(body.errors[0].message).toContain(
    'Cannot query field "nickname"',
  );
});
