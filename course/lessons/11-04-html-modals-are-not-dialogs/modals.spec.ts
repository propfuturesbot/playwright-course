import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/dialogs');
});

test('edit inside the modal, then save', async ({ page }) => {
  // An HTML modal is part of the page: no 'dialog' event.
  const browserDialogs: string[] = [];
  page.on('dialog', (dialog) => {
    browserDialogs.push(dialog.message());
    return dialog.dismiss();
  });

  const openModal = page.getByRole('button', {
    name: 'Open modal',
  });
  await openModal.click();

  const modal = page.getByRole('dialog', { name: 'Edit profile' });
  const name = modal.getByLabel('Display name');
  await expect(name).toBeFocused();
  await name.fill('Robin Hale');
  await modal.getByRole('button', { name: 'Save' }).click();

  await expect(modal).toBeHidden();
  await expect(page.getByText('Profile saved')).toBeVisible();
  await expect(openModal).toBeFocused();
  expect(browserDialogs).toEqual([]);
});

test('a modal on top of a modal', async ({ page }) => {
  await page.getByRole('button', { name: 'Open modal' }).click();
  const modal = page.getByRole('dialog', { name: 'Edit profile' });
  await modal
    .getByRole('button', { name: 'Delete profile' })
    .click();

  const confirm = page.getByRole('dialog', {
    name: 'Delete profile?',
  });
  await confirm.getByRole('button', { name: 'Delete' }).click();

  await expect(confirm).toBeHidden();
  await expect(modal).toBeHidden();
  await expect(page.getByText('Profile deleted')).toBeVisible();
});

test('the filters drawer', async ({ page }) => {
  await page.getByRole('button', { name: 'Open drawer' }).click();

  const drawer = page.getByRole('dialog', { name: 'Filters' });
  await drawer.getByLabel('Open orders only').check();
  await drawer
    .getByRole('button', { name: 'Apply filters' })
    .click();

  await expect(drawer).toBeHidden();
  await expect(
    page.getByText('Filters applied: open orders only'),
  ).toBeVisible();
});
