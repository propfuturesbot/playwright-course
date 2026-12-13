import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the customer form means what it should', async ({
  page,
}) => {
  await page.goto('/customers/new');

  // A constraint, not a full dump: plain text nodes left out.
  await expect(
    page.getByRole('form', { name: 'Customer' }),
  ).toMatchAriaSnapshot(`
    - textbox "Name" [required]
    - textbox "Email" [required]
    - combobox "Country" [required]
    - radiogroup "Status":
      - radio "Active" [checked]
    - switch "Newsletter"
    - button "Save"
    - link "Cancel":
      - /url: /customers
  `);
});

test('a regex where the text may change', async ({ page }) => {
  await page.goto('/customers');

  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Customers" [level=1]
    - link "New customer":
      - /url: /customers/new
    - paragraph: /Showing 1 to 10 of \\d+ customers/
  `);
});
