import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('create a customer: one click, logged', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Ines Moreau');
  await page.getByLabel('Email').fill('ines.moreau@example.test');

  // The one action we follow through the log.
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('heading', { name: 'Ines Moreau' }),
  ).toBeVisible();
});
