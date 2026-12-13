import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { signIn } from '../_shared/sign-in';

type AuditEntry = { method: string; path: string; status: number };

test('the edit is stored and audited', async ({
  page,
  request,
}) => {
  const { admin } = await createWorkspace(request);
  await signIn(page, admin);

  // Act in the UI, as a user would.
  await page.goto('/customers/cus_002/edit');
  const company = page.getByRole('textbox', { name: 'Company' });
  await company.fill('Copperline Holdings');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Customer saved' }),
  ).toBeVisible();

  // Assert by API: what did the server store?
  const stored = await page.request.get('/api/customers/cus_002');
  await expect(stored).toBeOK();
  expect(await stored.json()).toMatchObject({
    company: 'Copperline Holdings',
    version: 2,
  });

  // The audit entry may land a moment later: poll for it.
  await expect
    .poll(async () => {
      const audit = await page.request.get('/api/audit');
      const body = await audit.json();
      return body.items as AuditEntry[];
    })
    .toContainEqual(
      expect.objectContaining({
        method: 'PUT',
        path: '/api/customers/cus_002',
        status: 200,
      }),
    );
});
