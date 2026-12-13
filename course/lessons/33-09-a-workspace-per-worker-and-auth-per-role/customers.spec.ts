import { test, expect } from './fixtures';

test('each worker has its own workspace', async ({
  adminPage,
  workspace,
}) => {
  await adminPage.goto('/customers');
  await expect(adminPage.getByTestId('workspace-name')).toHaveText(
    workspace.workspace.name,
  );
});

test('an edit stays inside this workspace', async ({
  adminPage,
  request,
  workspace,
}) => {
  const response = await request.put('/api/customers/cus_001', {
    headers: {
      Authorization: `Bearer ${workspace.users.admin.token}`,
    },
    data: { company: 'Renamed by this worker' },
  });
  expect(response.ok()).toBeTruthy();

  await adminPage.goto('/customers/cus_001');
  await expect(
    adminPage.getByText('Renamed by this worker'),
  ).toBeVisible();
});

test('every test starts from the seed', async ({ adminPage }) => {
  await adminPage.goto('/customers/cus_001');
  await expect(
    adminPage.getByText('Bluefern Supply'),
  ).toBeVisible();
});

test('admin and viewer side by side', async ({
  adminPage,
  viewerPage,
}) => {
  await adminPage.goto('/customers/cus_001');
  await viewerPage.goto('/customers/cus_001');

  // The viewer may press Delete, but the server says no.
  viewerPage.once('dialog', (dialog) => dialog.accept());
  await viewerPage
    .getByRole('button', { name: 'Delete customer' })
    .click();
  await expect(
    viewerPage.getByRole('status', { name: 'Notifications' }),
  ).toContainText('You do not have permission to do that.');

  // The customer is still there for the admin.
  await adminPage.reload();
  await expect(
    adminPage.getByRole('heading', { name: 'Avery Abbot' }),
  ).toBeVisible();
});
