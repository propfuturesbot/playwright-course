import { test, expect } from './fixtures';

test('the account menu shows my role', async ({
  page,
  defaultRole,
}) => {
  // No sign-in, no goto: the page fixture did both.
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(
    page.getByText(`Role: ${defaultRole}`),
  ).toBeVisible();
});
