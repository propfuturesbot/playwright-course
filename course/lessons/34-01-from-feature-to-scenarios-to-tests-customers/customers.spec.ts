import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { CustomersTable } from './customers-table';
import { CustomerForm } from './customer-form';

// One test per scenario in notes.md. Each test gets its own
// fresh workspace, so the order of the tests does not matter.
test.describe('customers', () => {
  test.beforeEach(async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
  });

  test('an admin creates a customer', {
    tag: '@smoke',
  }, async ({ page }) => {
    await page.goto('/customers/new');
    const form = new CustomerForm(page);
    await form.fill({
      name: 'Noor Haddad',
      email: 'noor.haddad@example.test',
      company: 'Cedar Row Studio',
    });
    await form.save.click();

    await expect(
      page.getByRole('heading', { name: 'Noor Haddad', level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByRole('status', { name: 'Notifications' }),
    ).toContainText('Customer saved');
  });

  test('search finds customers by company', {
    tag: '@smoke',
  }, async ({ page }) => {
    const customers = new CustomersTable(page);
    await customers.open();
    await customers.search.fill('Lanternworks');

    await expect(customers.rowCount).toHaveText(
      'Showing 1 to 4 of 4 customers',
    );
    await expect(customers.row('Farah Birch')).toBeVisible();
  });

  test('sorting by name twice sorts descending', async ({
    page,
  }) => {
    const customers = new CustomersTable(page);
    await customers.open();
    await customers.sortBy('Company');
    await customers.sortBy('Name');
    await customers.sortBy('Name');

    await expect(customers.header('Name')).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    await expect(customers.firstName()).toHaveText('Jonas Lowry');
  });

  test('an admin edits a company name', async ({ page }) => {
    const customers = new CustomersTable(page);
    await customers.open();
    await customers.search.fill('Avery Ingram');
    await customers.openActions('Avery Ingram');
    await page.getByRole('menuitem', { name: 'Edit' }).click();

    const form = new CustomerForm(page);
    await form.fill({ company: 'Ingram & Daughters' });
    await form.save.click();

    await expect(page.getByRole('main')).toContainText(
      'Ingram & Daughters',
    );
  });

  test('bulk delete removes the selected customers', async ({
    page,
  }) => {
    const customers = new CustomersTable(page);
    await customers.open();
    await customers.search.fill('Avery');
    await expect(customers.rowCount).toHaveText(
      'Showing 1 to 6 of 6 customers',
    );
    await customers.select('Avery Ingram');
    await customers.select('Avery Garrow');
    await page
      .getByRole('region', { name: 'Bulk actions' })
      .getByRole('button', { name: 'Delete' })
      .click();
    await page
      .getByRole('dialog', { name: 'Delete 2 customers?' })
      .getByRole('button', { name: 'Delete' })
      .click();

    await expect(
      page.getByRole('status', { name: 'Notifications' }),
    ).toContainText('2 customers deleted');
    await expect(customers.rowCount).toHaveText(
      'Showing 1 to 4 of 4 customers',
    );
  });

  test('a bad email shows an error on the field', async ({
    page,
  }) => {
    await page.goto('/customers/new');
    const form = new CustomerForm(page);
    await form.fill({ name: 'Noor Haddad', email: 'not-an-email' });
    await form.save.click();

    await expect(form.email).toHaveAccessibleDescription(
      'Enter a valid email address.',
    );
    await expect(page).toHaveURL('/customers/new');
  });
});
