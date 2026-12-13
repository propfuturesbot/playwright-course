import { test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

export type NewCustomer = {
  name: string;
  email: string;
  country: string;
  tier: 'standard' | 'gold' | 'platinum';
};

// Valid by default. Name and email are unique per test and
// per run: the test's id plus the time.
export function aCustomer(
  overrides: Partial<NewCustomer> = {},
): NewCustomer {
  const stamp = `${test.info().testId.slice(-6)}-${Date.now()}`;
  const customer: NewCustomer = {
    name: `Customer ${stamp}`,
    email: `customer.${stamp}@example.test`,
    country: 'US',
    tier: 'standard',
    ...overrides,
  };
  console.log(`built: ${customer.name} <${customer.email}>`);
  return customer;
}

// The one named variant: everything valid but the email.
export function aCustomerWithInvalidEmail(): NewCustomer {
  return aCustomer({ email: 'not-an-email' });
}

// The same data, created through the API for setup.
export async function createCustomer(
  request: APIRequestContext,
  token: string,
  customer: NewCustomer = aCustomer(),
) {
  const response = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${token}` },
    data: customer,
  });
  return { status: response.status(), body: await response.json() };
}
