import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Not recommended: three tests that share one page and must
// run in this order. If one fails, the rest are skipped.
test.describe.configure({ mode: 'serial' });

let page: Page;

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage();
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);
});

test.afterAll(async () => {
  await page.close();
});

test('create a customer', async () => {
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByLabel('Company').fill('Cedar Row Studio');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();
});

test('edit the customer', async () => {
  // Needs the customer from the test above.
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

test('delete the customer', async () => {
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
