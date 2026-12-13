import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
});

// The page header, read the way assistive technology reads it.
test('the header in the accessibility tree', async ({ page }) => {
  const header = page.locator('.page-header');
  console.log(await header.ariaSnapshot());

  await expect(header).toMatchAriaSnapshot(`
    - heading "Customers" [level=1]
    - button "Export CSV"
    - link "New customer"
  `);
});

// Ask for the role and the name the tree shows.
test('find New customer by role and name', async ({ page }) => {
  // It looks like a button, but its role is link.
  const asButton = page.getByRole('button', {
    name: 'New customer',
  });
  await expect(asButton).toHaveCount(0);

  // The same element by its place in the layout. A redesign
  // that moves it breaks this path, not the role and name.
  const byPath = page.locator(
    'main .page-header .page-actions > :nth-child(2)',
  );
  await expect(byPath).toHaveText('New customer');

  await page.getByRole('link', { name: 'New customer' }).click();
  await expect(page).toHaveURL('/customers/new');
});
