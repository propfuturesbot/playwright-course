import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Where the codegen draft ends up after cleaning: sign-in moved
// to a helper, one clear name, and a check that the save worked.
test('create a customer', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('http://localhost:4100/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByLabel('Company').fill('Cedar Row Studio');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
});
