import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { signIn } from '../_shared/sign-in';

// Seed by API, act in the UI, verify by API: one hybrid test.
test('an API-seeded customer is edited in the UI', async ({
  page,
  request,
}) => {
  // Seed by API: a fresh workspace and one customer, no clicks.
  const { admin } = await createWorkspace(request);
  const created = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${admin.token}` },
    data: { name: 'Robin Vale', email: 'robin@example.test' },
  });
  await expect(created).toBeOK();
  const customer = await created.json();

  // Log in by API; page.request puts the cookie in the browser.
  await signIn(page, admin);

  // Act in the UI, as a user would.
  await page.goto(`/customers/${customer.id}/edit`);
  await page
    .getByRole('textbox', { name: 'Company' })
    .fill('Copperline Holdings');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Customer saved' }),
  ).toBeVisible();

  // Verify by API: the toast is not proof, the server is.
  const stored = await page.request.get(
    `/api/customers/${customer.id}`,
  );
  await expect(stored).toBeOK();
  expect(await stored.json()).toMatchObject({
    name: 'Robin Vale',
    company: 'Copperline Holdings',
  });
});
