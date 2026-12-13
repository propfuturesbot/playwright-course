import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

// HTML: the text the server sent. JavaScript adds the rows.
test('the rows are not in the HTML source', async ({ page }) => {
  const sent = await page.request.get('/customers');
  const source = await sent.text();
  const body = source.match(/<body>[\s\S]*<\/body>/)?.[0];
  console.log('source:', body);
  expect(source).not.toContain('Avery Abbot');

  // The app asks the API for the list after the page loads.
  const list = page.waitForResponse('**/api/customers?**');
  await page.goto('/customers');
  console.log('customers request:', (await list).status());

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('row', { name: /Avery Abbot/ }),
  ).toBeVisible();
});

// CSS: an element can be in the DOM and still not be drawn.
test('in the DOM, but hidden by CSS', async ({ page }) => {
  await page.goto('/playground/locators');
  const exercise = page.getByRole('region', {
    name: 'Hidden duplicates',
  });
  const buttons = exercise.locator('button', {
    hasText: 'Apply coupon',
  });

  await expect(buttons).toHaveCount(2);
  await expect(buttons.filter({ visible: true })).toHaveCount(1);

  const hidden = buttons.first();
  await expect(hidden).toBeHidden();
  const display = await hidden
    .locator('..')
    .evaluate((parent) => getComputedStyle(parent).display);
  console.log('in the DOM: 2, visible: 1, parent:', display);
});
