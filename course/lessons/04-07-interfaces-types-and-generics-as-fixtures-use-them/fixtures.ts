import { test as base } from '@playwright/test';
import type { Customer, CustomerFixtures } from './customer';

// A first look: the generic tells TypeScript which fixtures
// this `test` adds. Part 2 builds fixtures for real.
export const test = base.extend<CustomerFixtures>({
  firstCustomer: async ({ request }, use) => {
    const login = await request.post('/api/auth/login', {
      data: {
        email: 'admin@orderly.test',
        password: 'orderly123',
      },
    });
    const { token } = await login.json();
    const response = await request.get('/api/customers/cus_001', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const customer: Customer = await response.json();
    await use(customer);
  },
});

export { expect } from '@playwright/test';
