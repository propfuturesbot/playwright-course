import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('choose a due date in the calendar', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders/new');

  await page.getByRole('button', { name: 'Open calendar' }).click();
  const calendar = page.getByRole('dialog', {
    name: 'Choose date',
  });
  // Day 15 of the month shown; its name is the full date.
  await calendar.getByRole('button', { name: / 15, / }).click();

  await expect(calendar).toBeHidden();
  await expect(page.getByLabel('Due date')).toHaveAttribute(
    'data-value',
    /-15$/,
  );
});
