import { test } from '@playwright/test';

export type NewCustomer = {
  name: string;
  email: string;
  company: string;
  tier: 'Standard' | 'Gold' | 'Platinum';
};

// Fresh, valid data every time. A test changes only what it
// cares about; testId keeps names apart between tests, and the
// time keeps them apart between runs.
export function buildCustomer(
  overrides: Partial<NewCustomer> = {},
): NewCustomer {
  const id = `${test.info().testId}-${Date.now().toString(36)}`;
  return {
    name: `Customer ${id}`,
    email: `customer-${id}@example.test`,
    company: 'Builder Test Ltd',
    tier: 'Standard',
    ...overrides,
  };
}
