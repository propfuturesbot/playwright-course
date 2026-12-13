import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const users = ['admin', 'manager'];

// Hooks per iteration: inside a describe within the loop.
users.forEach((user) => {
  test.describe(`as ${user}`, () => {
    test.beforeEach(async ({ page }) => {
      await signIn(page, {
        email: `${user}@orderly.test`,
        password: 'orderly123',
      });
      await page.goto('/orders/new');
    });

    test('a whole quantity is accepted', async ({ page }) => {
      const field = page.getByRole('spinbutton', {
        name: 'Quantity',
      });
      await field.fill('5');
      await page
        .getByRole('button', { name: 'Place order' })
        .click();

      await expect(field).not.toHaveAttribute('aria-invalid');
      await expect(
        page.getByRole('combobox', { name: 'Customer' }),
      ).toHaveAttribute('aria-invalid', 'true');
    });
  });
});
