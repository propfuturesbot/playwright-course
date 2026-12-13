import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
});

test('only these links, in this order', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav).toMatchAriaSnapshot(`
    - list:
      - /children: equal
      - listitem:
        - link "Dashboard"
      - listitem:
        - link "Customers"
      - listitem:
        - link "Orders"
      - listitem:
        - link "Tasks"
      - listitem:
        - link "Playground"
  `);
});

test('the table header, all the way down', async ({ page }) => {
  const header = page
    .getByRole('table', { name: 'Customers' })
    .getByRole('row')
    .first();
  await expect(header).toMatchAriaSnapshot(`
    - row:
      - /children: deep-equal
      - columnheader "Select all customers on this page":
        - checkbox "Select all customers on this page"
      - columnheader "Name":
        - button "Name"
      - columnheader "Company":
        - button "Company"
      - columnheader "Email"
      - columnheader "Country"
      - columnheader "Status":
        - button "Status"
      - columnheader "Tier"
      - columnheader "Created":
        - button "Created"
      - columnheader "Actions"
  `);
});

test('the navigation, stored in a file', async ({ page }) => {
  // One file for every browser: main-navigation.aria.yml
  await expect(
    page.getByRole('navigation', { name: 'Main' }),
  ).toMatchAriaSnapshot({ name: 'main-navigation.aria.yml' });
});
