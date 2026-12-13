import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { seedFile } from './seed-file';

// Runs only after the setup project has passed.
test.beforeEach(async ({ page }) => {
  const users = JSON.parse(readFileSync(seedFile, 'utf8'));
  await signIn(page, users.admin);
});

test('the seeded workspace is open', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('workspace-name')).toHaveText(
    'Seeded by setup',
  );
});

test('the seeded customer is there', async ({ page }) => {
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Mira');
  await expect(
    page.getByRole('rowheader', { name: 'Mira Okafor' }),
  ).toBeVisible();
});
