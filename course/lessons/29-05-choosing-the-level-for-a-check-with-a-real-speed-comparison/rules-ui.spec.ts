import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { rules } from './rules';

const labels: Record<string, string> = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  company: 'Company',
};

for (const { rule, fields, message } of rules) {
  test(`UI: ${rule}`, async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('/customers/new');

    for (const [field, value] of Object.entries(fields)) {
      await page
        .getByRole('textbox', { name: labels[field] })
        .fill(value);
    }
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText(message)).toBeVisible();
    await expect(page).toHaveURL('/customers/new');
  });
}
