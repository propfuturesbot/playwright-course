import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The team's Jira site. The report turns a URL into a link.
const JIRA = 'https://orderly-course.atlassian.net/browse';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('create an order', {
  tag: '@smoke',
  annotation: {
    type: 'issue',
    description: `${JIRA}/ORD-12`,
  },
}, async ({ page }) => {
  await page.goto('/orders/new');
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Standing desk ($429.00)');
  await page.getByRole('button', { name: 'Place order' }).click();
  const dialog = page.getByRole('dialog', { name: 'Place order?' });
  await dialog.getByRole('button', { name: 'Place order' }).click();
  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
});

test('filter orders by status', async ({ page }) => {
  // Added while the test runs, for example from a lookup.
  test.info().annotations.push({
    type: 'issue',
    description: `${JIRA}/ORD-31`,
  });
  await page.goto('/orders');
  await page.getByRole('tab', { name: 'Placed' }).click();
  await expect(
    page.getByRole('tab', { name: 'Placed' }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect(
    page.getByRole('tabpanel', { name: 'Placed' }),
  ).toBeVisible();
});
