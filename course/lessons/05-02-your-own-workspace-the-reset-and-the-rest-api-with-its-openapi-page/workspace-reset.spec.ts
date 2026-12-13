import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('sign up, break the data, reset it', async ({ page }) => {
  const id = randomUUID().slice(0, 8);
  await page.goto('/signup');
  const email = `sam.${id}@example.test`;
  const label = (name: string) =>
    page.getByLabel(name, { exact: true });
  await label('Name').fill('Sam Tester');
  await label('Work email').fill(email);
  await label('Password').fill('pass-1234');
  await label('Workspace name').fill(`Sam Shop ${id}`);
  await label('I accept the terms').check();
  await page
    .getByRole('button', { name: 'Create workspace' })
    .click();

  // A private workspace with its own copy of the seed data.
  await expect(page.getByTestId('workspace-name')).toHaveText(
    `Sam Shop ${id}`,
  );
  await page.goto('/customers');
  await expect(page.getByText('of 60 customers')).toBeVisible();

  // page.request sends the page's session cookie along.
  const deleted = await page.request.delete(
    '/api/customers/cus_060',
  );
  await expect(deleted).toBeOK();
  await page.reload();
  await expect(page.getByText('of 59 customers')).toBeVisible();

  const reset = await page.request.post('/api/test/reset');
  await expect(reset).toBeOK();
  await page.reload();
  await expect(page.getByText('of 60 customers')).toBeVisible();
});
