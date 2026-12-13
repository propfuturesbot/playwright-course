import { test, expect } from './role-fixtures';

// Avery Ingram (cus_021) has no orders, so an admin may delete it.
const customerUrl = '/customers/cus_021';

test('a viewer cannot delete a customer in the UI', {
  tag: '@smoke',
}, async ({
  viewerPage: page,
}) => {
  await page.goto(customerUrl);
  page.once('dialog', (dialog) => dialog.accept());
  const deleteCall = page.waitForResponse(
    (r) => r.request().method() === 'DELETE',
  );
  await page
    .getByRole('button', { name: 'Delete customer' })
    .click();

  expect((await deleteCall).status()).toBe(403);
  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('You do not have permission to do that.');
  await expect(
    page.getByRole('heading', { name: 'Avery Ingram' }),
  ).toBeVisible();
});

test('the API refuses the viewer too', { tag: '@smoke' }, async ({
  viewerPage,
  adminPage,
}) => {
  const viewer = await viewerPage.request.delete(
    '/api/customers/cus_021',
  );
  expect(viewer.status()).toBe(403);
  expect(await viewer.json()).toMatchObject({
    error: { code: 'forbidden' },
  });

  const admin = await adminPage.request.delete(
    '/api/customers/cus_021',
  );
  expect(admin.status()).toBe(200);
});

test('an admin change shows up for a manager', async ({
  adminPage,
  managerPage,
}) => {
  await managerPage.goto(customerUrl);
  await expect(managerPage.getByRole('main')).toContainText(
    'Granite Peak Tools',
  );

  await adminPage.goto(`${customerUrl}/edit`);
  await adminPage
    .getByRole('textbox', { name: 'Company' })
    .fill('Ingram Freight');
  await adminPage.getByRole('button', { name: 'Save' }).click();
  await expect(
    adminPage.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');

  await managerPage.reload();
  await expect(managerPage.getByRole('main')).toContainText(
    'Ingram Freight',
  );
});
