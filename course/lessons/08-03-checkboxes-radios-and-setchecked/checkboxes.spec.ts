import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/inputs');
});

test('check states the result you want', async ({ page }) => {
  const cheese = page.getByRole('checkbox', { name: 'Cheese' });

  await cheese.check();
  await expect(cheese).toBeChecked();

  // Already checked, so check() leaves it as it is.
  await cheese.check();
  await expect(cheese).toBeChecked();

  await cheese.uncheck();
  await expect(cheese).not.toBeChecked();
});

test('a radio button and a switch', async ({ page }) => {
  const medium = page.getByRole('radio', { name: 'Medium' });
  await medium.check();
  await expect(medium).toBeChecked();

  const emails = page.getByRole('switch', {
    name: 'Email notifications',
  });
  await emails.check();
  await expect(emails).toBeChecked();
});

test('setChecked takes the state from test data', async ({
  page,
}) => {
  const toppings = {
    Cheese: true,
    Mushrooms: false,
    Olives: true,
    Peppers: false,
  };

  for (const [name, wanted] of Object.entries(toppings)) {
    const box = page.getByRole('checkbox', { name });
    await box.setChecked(wanted);
    await expect(box).toBeChecked({ checked: wanted });
  }
});
