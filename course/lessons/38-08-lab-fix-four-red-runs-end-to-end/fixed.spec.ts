import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.describe.configure({ mode: 'parallel' });

// Fix 1: the role the page really uses.
test('export the customers', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.csv$/);
});

// Fix 2: every test signs in to a workspace of its own.
for (const who of ['first', 'second']) {
  test(`${who} test adds Lena`, async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    const response = await page.request.post('/api/customers', {
      data: { name: 'Lena Park', email: 'lena@example.test' },
    });
    expect(response.status()).toBe(201);
  });
}
