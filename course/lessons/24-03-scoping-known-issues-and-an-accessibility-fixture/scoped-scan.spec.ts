import type { AxeResults } from 'axe-core';
import { test, expect } from './axe-test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('the open order dialog has no violations', async ({
  page,
  request,
  makeAxeBuilder,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders/new');
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('group', { name: 'Line 1' })
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Place order?' }),
  ).toBeVisible();

  // Only the dialog: the rest of the page is not scanned.
  const results = await makeAxeBuilder()
    .include('dialog')
    .analyze();

  expect(results.violations).toEqual([]);
});

// Known issue: the cart link's name does not contain its text.
// It is excluded here, and every other element is still checked.
test('the shop, apart from the cart link', async ({
  page,
  makeAxeBuilder,
}) => {
  await page.goto('/shop');
  await expect(
    page.getByRole('heading', { name: 'Shop' }),
  ).toBeVisible();

  const results = await makeAxeBuilder()
    .exclude('.store-cart')
    .analyze();

  expect(results.violations).toEqual([]);
});

// The same issue by rule: this rule is off for the whole page.
test('the shop, with one rule switched off', async ({
  page,
  makeAxeBuilder,
}) => {
  await page.goto('/shop');
  await expect(
    page.getByRole('heading', { name: 'Shop' }),
  ).toBeVisible();

  const results = await makeAxeBuilder()
    .disableRules(['label-content-name-mismatch'])
    .analyze();

  expect(results.violations).toEqual([]);
});

// Rule ids and targets only: a new violation changes this.
const fingerprints = (results: AxeResults) =>
  JSON.stringify(
    results.violations.map((violation) => ({
      rule: violation.id,
      targets: violation.nodes.map((node) => node.target),
    })),
    null,
    2,
  );

test('the shop has only its known violation', async ({
  page,
  makeAxeBuilder,
}, testInfo) => {
  await page.goto('/shop');
  await expect(
    page.getByRole('heading', { name: 'Shop' }),
  ).toBeVisible();

  const results = await makeAxeBuilder().analyze();
  await testInfo.attach('accessibility-scan-results', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });

  expect(fingerprints(results)).toMatchSnapshot('shop-a11y.json');
});
