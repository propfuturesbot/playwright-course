import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  expect(login.ok()).toBe(true);
});

// The count may change, so the paragraph is matched by a regex.
test('the customers page has its heading, link and count', async ({
  page,
}) => {
  await page.goto('/customers');

  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Customers" [level=1]
    - link "New customer":
      - /url: /customers/new
    - paragraph: /Showing 1 to 10 of \\d+ customers/
  `);
});
