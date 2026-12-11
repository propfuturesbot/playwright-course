import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('click waits for an overlay to go away', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/waiting');

  await page.getByRole('button', { name: 'Send report' }).click();

  await expect(page.getByText('Report sent')).toBeVisible();
});

test('fill waits for an inert region to wake up', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/playground/waiting');

  const nickname = page.getByLabel('Nickname');
  await nickname.fill('Robin');
  await page.getByRole('button', { name: 'Save nickname' }).click();

  await expect(nickname).toHaveValue('Robin');
  await expect(page.getByText('Nickname saved')).toBeVisible();
});

test('a read-only field is not editable', async ({ page }) => {
  await page.goto('http://localhost:4100/orders/new');

  const dueDate = page.getByLabel('Due date');
  await expect(dueDate).not.toBeEditable();

  // Users pick this date with the calendar, so the test does too.
  await page.getByRole('button', { name: 'Open calendar' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Choose date' }),
  ).toBeVisible();
});
