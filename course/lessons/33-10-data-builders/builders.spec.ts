import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import {
  aCustomer,
  aCustomerWithInvalidEmail,
  createCustomer,
} from './customer-builder';

test('a gold customer shows in the list', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  const gold = aCustomer({ tier: 'gold' });
  const made = await createCustomer(
    request,
    users.admin.token,
    gold,
  );
  expect(made.status).toBe(201);

  await signIn(page, users.admin);
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill(gold.name);
  await expect(
    page.getByRole('row').filter({ hasText: gold.name }),
  ).toContainText('Gold');
});

test('an invalid email is refused with 422', async ({
  request,
}) => {
  const users = await createWorkspace(request);
  const made = await createCustomer(
    request,
    users.admin.token,
    aCustomerWithInvalidEmail(),
  );
  expect(made.status).toBe(422);
  expect(made.body.error.fields.email).toBe(
    'Enter a valid email address.',
  );
});
