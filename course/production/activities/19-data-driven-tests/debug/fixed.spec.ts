import { test, expect } from '@playwright/test';

// A small test data builder: valid defaults, override what matters.
function buildCustomer(overrides: { tier?: string } = {}) {
  // Unique per test and per run: testId plus the time.
  const id = `${test.info().testId}-${Date.now().toString(36)}`;
  return {
    name: `Customer ${id}`,
    email: `customer.${id}@example.test`,
    ...overrides,
  };
}

const tiers = ['standard', 'gold', 'platinum'];

tiers.forEach((tier) => {
  test(`create a ${tier} customer`, async ({ request }) => {
    await request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    const response = await request.post('/api/customers', {
      data: buildCustomer({ tier }),
    });
    expect(response.status()).toBe(201);
    expect((await response.json()).tier).toBe(tier);
  });
});
