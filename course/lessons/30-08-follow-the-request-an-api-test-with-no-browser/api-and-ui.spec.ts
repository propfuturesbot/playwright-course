import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('API: create a customer, no browser', async ({
  request,
}) => {
  const users = await createWorkspace(request);

  // HTTP straight from Node.js: no page, no browser.
  const response = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
    data: { name: 'Ines Moreau', email: 'ines@example.test' },
  });

  expect(response.status()).toBe(201);
  const customer = await response.json();
  expect(customer.name).toBe('Ines Moreau');
});

test('UI: create the same customer', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Ines Moreau');
  await page.getByLabel('Email').fill('ines@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Ines Moreau' }),
  ).toBeVisible();
});
