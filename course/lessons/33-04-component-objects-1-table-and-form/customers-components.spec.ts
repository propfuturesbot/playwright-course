import { test, expect } from '@playwright/test';
import { TableComponent } from './components/table';
import { FormComponent } from './components/form';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('the customers table: row, cell, sort, page', async ({
  page,
}) => {
  await page.goto('/customers');
  const table = new TableComponent(
    page.getByRole('table', { name: 'Customers' }),
    page.getByRole('navigation', { name: 'Pagination' }),
  );

  const email = await table.cell('Avery Abbot', 'Email');
  await expect(email).toHaveText('avery.abbot@example.test');

  await table.sortBy('Name');
  await expect(table.header('Name')).toHaveAttribute(
    'aria-sort',
    'descending',
  );
  await expect(table.row('Avery Abbot')).toHaveCount(0);

  await table.nextPage();
  await expect(table.pager).toContainText('Page 2 of 6');
});

test('the customer form: errors, then a save', async ({
  page,
}) => {
  await page.goto('/customers/new');
  const form = new FormComponent(
    page.getByRole('form', { name: 'Customer' }),
  );

  await form.submit();
  await expect(form.field('Name')).toHaveAccessibleDescription(
    'Name is required.',
  );
  await expect(form.field('Email')).toHaveAccessibleDescription(
    'Email is required.',
  );

  await form.fill({ Name: 'Noor Haddad', Email: 'noor@' });
  await form.submit();
  await expect(form.field('Email')).toHaveAccessibleDescription(
    'Enter a valid email address.',
  );

  await form.fill({ Email: 'noor.haddad@example.test' });
  await form.submit();
  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();
});
