import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.describe('files', () => {
  test.beforeEach(async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
  });

  test('an uploaded file downloads with the same content', {
    tag: '@smoke',
  }, async ({
    page,
  }, testInfo) => {
    const text = 'Delivery window: Mondays, 8 to 10 a.m.\n';
    await page.goto('/customers/cus_021');
    await page.getByRole('tab', { name: 'Files' }).click();

    // A file made in memory: no file on disk is needed.
    await page.getByLabel('Add files').setInputFiles({
      name: 'delivery-notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(text),
    });
    await expect(
      page.getByRole('status', { name: 'Notifications' }),
    ).toContainText('File uploaded');

    const item = page
      .getByRole('list', { name: 'Attachments' })
      .getByRole('listitem')
      .filter({ hasText: 'delivery-notes.txt' });
    // Start waiting before the click, or the event can be missed.
    const downloadPromise = page.waitForEvent('download');
    await item.getByRole('link', { name: 'Download' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('delivery-notes.txt');
    const saved = testInfo.outputPath('delivery-notes.txt');
    await download.saveAs(saved);
    expect(await readFile(saved, 'utf8')).toBe(text);
  });

  test('a file over 2 MB is refused', async ({ page }) => {
    await page.goto('/customers/cus_021');
    await page.getByRole('tab', { name: 'Files' }).click();

    await page.getByLabel('Add files').setInputFiles({
      name: 'scan.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
    });

    await expect(page.getByRole('alert')).toHaveText(
      'scan.pdf is larger than 2 MB.',
    );
    await expect(page.getByText('No files yet.')).toBeVisible();
  });

  test('the CSV export has the same rows as the API', async ({
    page,
  }, testInfo) => {
    await page.goto('/customers');
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('customers.csv');
    const saved = testInfo.outputPath('customers.csv');
    await download.saveAs(saved);
    await testInfo.attach('customers.csv', {
      path: saved,
      contentType: 'text/csv',
    });

    const file = await readFile(saved, 'utf8');
    const api = await page.request.get('/api/customers/export.csv');
    expect(file).toBe(await api.text());
    const rows = file.trim().split('\r\n');
    expect(rows[0]).toBe(
      'id,name,email,phone,company,country,status,tier,createdAt',
    );
    expect(rows).toHaveLength(61);
  });
});
