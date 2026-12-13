import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('one look versus looking until it is true', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/playground/waiting');
  const confirm = page.getByRole('button', {
    name: 'Confirm booking',
  });

  // Non-retrying: read the value once, compare it once.
  const enabledNow = await confirm.isEnabled();
  // The lint rule warns about exactly this. Here it's the point.
  // eslint-disable-next-line playwright/prefer-web-first-assertions
  expect(enabledNow).toBe(false);

  // Retrying: asks again and again, for up to 5 seconds.
  await expect(confirm).toBeEnabled();
});

test('the Customer saved toast, checked web-first', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Rui Tanaka');
  await page.getByLabel('Email').fill('rui.tanaka@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  // A locator assertion: awaited, and retried until it holds.
  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
});
