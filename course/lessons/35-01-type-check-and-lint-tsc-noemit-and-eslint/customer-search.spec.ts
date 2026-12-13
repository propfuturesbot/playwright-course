import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The file both checks read: tsc for types, ESLint for awaits.
test('search finds the customers of one company', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers');

  const query: string = 'Driftwood';
  await page.getByLabel('Search customers').fill(query);

  await expect(
    page.getByText('Showing 1 to 4 of 4 customers'),
  ).toBeVisible();
});
