import { test, expect as baseExpect } from '@playwright/test';
import { z } from 'zod';
import { Customer, CustomerList } from './customer-schema';
import { createWorkspace } from '../_shared/workspace';

// One assertion for the whole body; on failure, zod's own
// message names the path of every wrong field.
const expect = baseExpect.extend({
  toMatchSchema(received: unknown, schema: z.ZodType) {
    const result = schema.safeParse(received);
    return {
      name: 'toMatchSchema',
      pass: result.success,
      message: () =>
        result.success
          ? 'Expected the body not to match the schema'
          : z.prettifyError(result.error),
    };
  },
});

test('a customer matches the contract', async ({ request }) => {
  const users = await createWorkspace(request);
  const response = await request.get('/api/customers/cus_002', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  await expect(response).toBeOK();

  // Unknown until checked: a TypeScript type is gone at run time.
  const body: unknown = await response.json();
  expect(body).toMatchSchema(Customer);
});

test('every customer on the first page matches', async ({
  request,
}) => {
  const users = await createWorkspace(request);
  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  await expect(response).toBeOK();

  const body: unknown = await response.json();
  expect(body).toMatchSchema(CustomerList);
});

test('a renamed field is caught, with its path', async ({
  request,
}) => {
  const users = await createWorkspace(request);
  const response = await request.get('/api/customers/cus_002', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  // What the mobile app would get if email were renamed.
  const { email, ...rest } = await response.json();
  const renamed = { ...rest, emailAddress: email };

  const result = Customer.safeParse(renamed);
  expect(result.success).toBe(false);
  expect(result.error?.issues[0].path).toEqual(['email']);
});
