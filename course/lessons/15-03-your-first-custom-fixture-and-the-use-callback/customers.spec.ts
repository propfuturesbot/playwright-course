// test and expect come from our own file, not the package.
import { test, expect } from './fixtures';

test('add a customer', async ({ customersPage }) => {
  console.log('test: body');
  const { page, created } = customersPage;
  const email = `kim.${Date.now()}@example.test`;

  await page.getByRole('link', { name: 'New customer' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Kim Ode');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('button', { name: 'Save' }).click();
  created.push(email);

  await expect(page.getByText('Customer saved')).toBeVisible();
});

test('the table is ready', async ({ customersPage }) => {
  console.log('test: body');
  await expect(
    customersPage.page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});
