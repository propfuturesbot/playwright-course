import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { addCustomer } from './flows/add-customer';

export const saved = 'Ines Moreau';

// Tests sit on top: they import flows, never the other way.
test('a flow adds a customer', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  const customer = await addCustomer(page);

  await expect(
    page.getByRole('heading', { name: customer.name }),
  ).toBeVisible();
});
