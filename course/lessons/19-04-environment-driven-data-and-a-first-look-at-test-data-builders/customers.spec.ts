import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { buildCustomer } from './customer-builder';
import type { NewCustomer } from './customer-builder';

test.beforeEach(async ({ page }) => {
  // The shared demo workspace: names must not collide here.
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

async function createCustomer(page: Page, customer: NewCustomer) {
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill(customer.name);
  await page.getByLabel('Email').fill(customer.email);
  await page.getByLabel('Company').fill(customer.company);
  await page
    .getByRole('combobox', { name: 'Tier' })
    .selectOption(customer.tier);
  await page.getByRole('button', { name: 'Save' }).click();
}

test('a standard customer', async ({ page }) => {
  const customer = buildCustomer();
  await createCustomer(page, customer);

  await expect(
    page.getByRole('heading', { name: customer.name }),
  ).toBeVisible();
});

test('a gold customer', async ({ page }) => {
  const customer = buildCustomer({ tier: 'Gold' });
  await createCustomer(page, customer);

  await expect(
    page.getByRole('heading', { name: customer.name }),
  ).toBeVisible();
  await expect(page.getByText('Gold')).toBeVisible();
});
