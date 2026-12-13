import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The same two tests run on the laptop and in the container.
test('the sign-in page loads', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('the dashboard shows the key numbers', async ({
  page,
  request,
  browser,
}) => {
  // Where did this run? The report shows it per test.
  test.info().annotations.push({
    type: 'ran on',
    description: `${process.platform}, ${browser.version()}`,
  });

  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/dashboard');

  const numbers = page.getByRole('region', { name: 'Key numbers' });
  await expect(
    numbers.getByRole('group', { name: 'Customers' }),
  ).toContainText('60');
});
