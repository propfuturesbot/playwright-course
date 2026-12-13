import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

const pageSize: number = 10;

test('the first page shows ten customers', async ({
  page,
  request,
}) => {
  const { admin } = await createWorkspace(request);
  await signIn(page, admin);
  await page.goto('/customers');

  await expect(
    page.getByText(`Showing 1 to ${pageSize} of 60 customers`),
  ).toBeVisible();
});
