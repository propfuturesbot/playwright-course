import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('a locator looks again after the table re-sorts', async ({
  page,
  request,
}) => {
  // A description, not an element: nothing is searched yet.
  const firstName = page
    .getByRole('table', { name: 'Customers' })
    .getByRole('row')
    .nth(1)
    .getByRole('rowheader');

  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers');
  await expect(firstName).toHaveText('Avery Abbot');

  // The table re-renders in the other order.
  await page.getByRole('button', { name: 'Name', exact: true })
    .click();

  // Same locator, new search, new first row.
  await expect(firstName).toHaveText('Jonas Lowry');
});

test('one locator, many matches, one row at a time', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers');

  // Matches the Actions button of every row on the page.
  const actions = page.getByRole('button', {
    name: /^Actions for/,
  });
  await expect(actions).toHaveCount(10);

  // Narrow it down to one row, then act on it.
  await page
    .getByRole('row', { name: /Avery Abbot/ })
    .getByRole('button', { name: /^Actions for/ })
    .click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await expect(page).toHaveURL(/\/customers\/.+\/edit$/);
});
