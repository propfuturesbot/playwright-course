import { test, expect } from '@playwright/test';

// Open the "New customer" form from the customers page header.
test('open the new customer form', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  // It looks like a button, but its role is link.
  const newCustomer = page.getByRole('link', {
    name: 'New customer',
  });
  await expect(newCustomer).toBeVisible();
  await newCustomer.click();

  await expect(page).toHaveURL('/customers/new');
});
