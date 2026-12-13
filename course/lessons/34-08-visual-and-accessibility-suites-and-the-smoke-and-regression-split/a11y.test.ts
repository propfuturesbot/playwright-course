import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// What a screen reader is told about the page: roles, names and
// states. A missing label or a div posing as a button fails.
test('the sign-in form is labelled', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Sign in" [level=1]
    - textbox "Email"
    - textbox "Password"
    - button "Sign in" [disabled]
  `);
});

test('the new customer form is labelled', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers/new');

  await expect(
    page.getByRole('form', { name: 'Customer' }),
  ).toMatchAriaSnapshot(`
    - textbox "Name" [required]
    - textbox "Email" [required]
    - textbox "Phone"
    - textbox "Company"
    - combobox "Country" [required]
    - combobox "Tier"
    - radiogroup "Status":
      - radio "Active" [checked]
      - radio "Inactive"
      - radio "Lead"
    - textbox "Notes"
    - switch "Newsletter"
    - button "Save"
    - link "Cancel"
  `);
});
