import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('an edit shows on the details page', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('http://localhost:4100/customers/cus_021/edit');
  await page.getByLabel('Phone').fill('+44 20 7946 0000');
  await page.getByLabel('Company').fill('Harbour Lights Ltd');
  await page.getByLabel('Tier').selectOption('Gold');
  await page.getByRole('radio', { name: 'Lead' }).check();
  await page.getByLabel('Notes').fill('Call after 2 pm.');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' })
      .getByText('Customer saved'),
    'should confirm the save',
  ).toBeVisible();

  // Five soft checks: a failure is recorded, the test goes on.
  const details = page.getByRole('tabpanel', { name: 'Overview' });
  await expect
    .soft(details, 'phone should be saved')
    .toContainText('+44 20 7946 0000');
  await expect
    .soft(details, 'company should be saved')
    .toContainText('Harbour Lights Ltd');
  await expect
    .soft(details, 'tier should be saved')
    .toContainText('Gold');
  await expect
    .soft(details, 'status should be saved')
    .toContainText('Lead');
  await expect
    .soft(details, 'notes should be saved')
    .toContainText('Call after 2 pm.');

  // Stop here if any soft check failed.
  expect(test.info().errors).toHaveLength(0);

  await page.getByRole('tab', { name: 'Orders' }).click();
  await expect(
    page.getByRole('tabpanel', { name: 'Orders' }),
  ).toBeVisible();
});
