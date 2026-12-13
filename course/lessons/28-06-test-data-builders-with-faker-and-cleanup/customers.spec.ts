import { faker } from '@faker-js/faker';
import { test, expect } from './data-test';
import { buildCustomer } from './customer-builder';
import { signIn } from '../_shared/sign-in';

test('a built customer appears in the table', async ({
  page,
  workspace,
  newCustomer,
}) => {
  const customer = await newCustomer();

  await signIn(page, workspace.admin);
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill(customer.name);
  await expect(
    page.getByRole('row', { name: customer.name }),
  ).toBeVisible();
});

test('an override changes only that field', async ({
  newCustomer,
}) => {
  const customer = await newCustomer({ tier: 'gold' });

  expect(customer.tier).toBe('gold');
  expect(customer.email).toMatch(/@example\.test$/);
});

test('a seeded Faker repeats its values', () => {
  faker.seed(2026);
  const first = buildCustomer();
  faker.seed(2026);
  const second = buildCustomer();

  expect(second).toEqual(first);
});

// Whatever ran before in this worker, it cleaned up after itself.
test('every test starts from the seed', async ({
  request,
  workspace,
}) => {
  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${workspace.admin.token}` },
  });

  expect((await response.json()).total).toBe(60);
});
