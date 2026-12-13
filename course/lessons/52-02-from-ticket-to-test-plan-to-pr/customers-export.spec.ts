import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { TICKET_URL } from './ticket';

const HEADER =
  'id,name,email,phone,company,country,status,tier,createdAt';

async function exportCsv(page: Page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('customers.csv');
  const text = await readFile(await file.path(), 'utf8');
  return text.split('\r\n').filter(Boolean);
}

test.describe('customers CSV export', {
  annotation: { type: 'issue', description: TICKET_URL },
}, () => {
  test.beforeEach(async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.manager);
    await page.goto('/customers');
  });

  test('CSV-01 a manager exports every customer', async ({
    page,
  }) => {
    await expect(
      page.getByText('Showing 1 to 10 of 60 customers'),
    ).toBeVisible();

    const rows = await exportCsv(page);

    expect(rows[0]).toBe(HEADER);
    expect(rows).toHaveLength(61);
  });

  test('CSV-02 the file follows the search', async ({ page }) => {
    await page
      .getByRole('searchbox', { name: 'Search customers' })
      .fill('Avery');
    await expect(
      page.getByText('Showing 1 to 6 of 6 customers'),
    ).toBeVisible();

    const rows = await exportCsv(page);

    expect(rows).toHaveLength(7);
    for (const row of rows.slice(1)) {
      expect(row).toContain('Avery');
    }
  });
});
