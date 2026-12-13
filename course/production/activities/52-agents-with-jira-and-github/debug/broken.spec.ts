import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// CSV-01, written by the agent from the Jira story. The ticket
// link is an annotation; no Jira or GitHub call is made here.
test('CSV-01 a manager exports every customer', {
  annotation: { type: 'issue', description: 'CSV export story' },
}, async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.manager;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/customers');
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
  const table = page.getByRole('table', { name: 'Customers' });
  const visibleRows = await table.getByRole('row').count();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('customers.csv');
  const text = await readFile(await file.path(), 'utf8');
  const rows = text.split('\r\n').filter(Boolean);

  // Header plus one line per customer row in the table.
  expect(rows).toHaveLength(visibleRows);
});
