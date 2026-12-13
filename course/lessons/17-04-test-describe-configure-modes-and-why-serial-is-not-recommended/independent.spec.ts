import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The same checks as independent tests. Each one makes its
// own workspace and its own customer, so any order works.
test.describe.configure({ mode: 'parallel' });

async function seedCustomer(page: Page) {
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);
  const response = await page.request.post('/api/customers', {
    data: {
      name: 'Noor Haddad',
      email: 'noor.haddad@example.test',
      company: 'Cedar Row Studio',
      country: 'US',
    },
  });
  expect(response.status()).toBe(201);
}

test('create a customer', async ({ page }) => {
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByLabel('Company').fill('Cedar Row Studio');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();
});

test('edit a customer', async ({ page }) => {
  await seedCustomer(page);

  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Noor');
  await page
    .getByRole('button', { name: 'Actions for Noor Haddad' })
    .click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await page.getByLabel('Company').fill('Cedar Row Ltd');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('Cedar Row Ltd')).toBeVisible();
});

test('delete a customer', async ({ page }) => {
  await seedCustomer(page);

  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Noor');
  await page
    .getByRole('button', { name: 'Actions for Noor Haddad' })
    .click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page
    .getByRole('dialog', { name: 'Delete Noor Haddad?' })
    .getByRole('button', { name: 'Delete' })
    .click();

  await expect(
    page.getByText('No customers match your filters.'),
  ).toBeVisible();
});
