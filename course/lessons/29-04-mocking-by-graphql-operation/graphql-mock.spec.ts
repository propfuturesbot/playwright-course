import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { mockOperation } from './mock-operation';

test.beforeEach(async ({ page, request }) => {
  // A fresh workspace: exactly the seed, whatever other tests do.
  const users = await createWorkspace(request);
  await signIn(page, users.viewer);
});

test('empty customers, everything else real', async ({ page }) => {
  const seen: string[] = [];
  await page.route('**/api/graphql', async (route) => {
    const { operationName } = route.request().postDataJSON();
    seen.push(operationName);
    if (operationName === 'Customers') {
      return route.fulfill({
        json: { data: { customers: { total: 0, items: [] } } },
      });
    }
    return route.fallback();
  });
  await page.goto('/playground/graphql');

  await expect(page.getByText('No customers found.')).toBeVisible();
  await expect(page.getByText('0 customers found')).toBeVisible();
  // The other operations reached the server.
  await expect(page.getByTestId('gql-stats')).toContainText(
    '60 customers',
  );
  await expect(page.getByTestId('gql-viewer')).toContainText(
    'Casey Viewer',
  );
  expect(seen.sort()).toEqual([
    'Customers',
    'DirectoryStats',
    'Viewer',
  ]);
});

test('the same mock as a helper', async ({ page }) => {
  await mockOperation(page, 'Customers', {
    data: { customers: { total: 0, items: [] } },
  });
  await page.goto('/playground/graphql');

  await expect(page.getByText('No customers found.')).toBeVisible();
  await expect(page.getByTestId('gql-stats')).toContainText(
    '24 products',
  );
});
