import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// CSV-01, checked against the story's acceptance criteria.
// No Jira or GitHub call is made here.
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

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('customers.csv');
  const text = await readFile(await file.path(), 'utf8');
  const rows = text.split('\r\n').filter(Boolean);

  // Acceptance criterion 3: one row per matching customer, not
  // only the visible page. Header plus all 60.
  expect(rows[0]).toBe(
    'id,name,email,phone,company,country,status,tier,createdAt',
  );
  expect(rows).toHaveLength(61);
});
