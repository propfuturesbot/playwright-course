import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ConfirmModal } from './components/modal';
import { Toast } from './components/toast';
import { DatePicker } from './components/date-picker';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  // The calendar opens on "today", so we fix today.
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));
  await page.goto('/orders/new');
});

async function fillOrder(page: Page) {
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page.getByLabel('Product').selectOption('prd_001');
}

test('pick a due date in the next month', async ({ page }) => {
  const dueDate = new DatePicker(page, 'Due date');

  await dueDate.pick('2026-02-03');

  await expect(dueDate.field).toHaveValue(
    'Tuesday, February 3, 2026',
  );
});

test('place an order: modal, then toast', async ({ page }) => {
  await fillOrder(page);
  await new DatePicker(page, 'Due date').pick('2026-01-20');
  await page.getByRole('button', { name: 'Place order' }).click();

  await new ConfirmModal(page, 'Place order?').confirm(
    'Place order',
  );

  const toast = new Toast(page);
  await toast.expectShown('Order ORD-1041 placed');
  await toast.expectGone('Order ORD-1041 placed');
});

test('cancel the modal and stay on the form', async ({ page }) => {
  await fillOrder(page);
  await page.getByRole('button', { name: 'Place order' }).click();

  await new ConfirmModal(page, 'Place order?').cancel();

  await expect(page).toHaveURL(/\/orders\/new$/);
});
