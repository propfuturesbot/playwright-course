import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('the dashboard opens', { tag: '@smoke' }, async ({
  page,
  request,
}) => {
  const { viewer } = await createWorkspace(request);
  await signIn(page, viewer);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the customers list opens', { tag: '@smoke' }, async ({
  page,
  request,
}) => {
  const { viewer } = await createWorkspace(request);
  await signIn(page, viewer);
  await page.goto('/customers');
  await expect(
    page.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
});

test(
  'a viewer cannot delete a customer',
  {
    tag: '@regression',
    annotation: {
      type: 'issue',
      description: 'Viewers see Delete customer; the API refuses',
    },
  },
  async ({ page, request }) => {
    const { viewer } = await createWorkspace(request);
    await signIn(page, viewer);
    await page.goto('/customers/cus_001');

    page.once('dialog', (dialog) => dialog.accept());
    await page
      .getByRole('button', { name: 'Delete customer' })
      .click();
    await expect(
      page.getByRole('status', { name: 'Notifications' }),
    ).toContainText('You do not have permission to do that.');
  },
);
