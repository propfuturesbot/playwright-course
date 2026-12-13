import { test, expect } from '@playwright/test';
import { ESLint } from 'eslint';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

// A draft: green, and wrong by our rules (a fixed wait).
test('dashboard loads', async ({ page }) => {
  await page.goto('/dashboard');
  await new Promise((done) => setTimeout(done, 3000));
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});

// Reviewed: wait for the app's own signal, then check.
test('the sales report finishes loading', async ({ page }) => {
  await page.goto('/dashboard');

  // The report job says Running for about four seconds.
  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});

// The tools are quiet: only a reviewer sees the sleep.
test('lint has nothing to say about the draft', async () => {
  const [result] = await new ESLint().lintFiles([__filename]);

  console.log(
    `ESLint: ${result.errorCount} errors, ` +
      `${result.warningCount} warnings`,
  );
  expect(result.errorCount + result.warningCount).toBe(0);
});
