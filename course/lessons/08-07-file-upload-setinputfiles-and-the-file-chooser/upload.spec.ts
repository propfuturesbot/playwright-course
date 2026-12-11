import path from 'node:path';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

const note = path.join(__dirname, 'files', 'delivery-note.txt');
const prices = path.join(__dirname, 'files', 'price-update.csv');

test('upload to a customer: one, several, too big', async ({
  page,
  request,
}) => {
  // Uploads are saved, so this test gets its own workspace.
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('http://localhost:4100/customers/cus_001');
  await page.getByRole('tab', { name: 'Files' }).click();

  const input = page.getByLabel('Add files');
  const files = page.getByRole('list', { name: 'Attachments' });

  await input.setInputFiles(note);
  await expect(files).toContainText('delivery-note.txt');

  await input.setInputFiles([note, prices]);
  await expect(files.getByRole('listitem')).toHaveCount(5);

  // A file made in memory: 3 MB of zeros, no file on disk.
  await input.setInputFiles({
    name: 'scan.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(3 * 1024 * 1024),
  });
  await expect(page.getByRole('alert')).toHaveText(
    'scan.pdf is larger than 2 MB.',
  );
});

test('the file chooser, and clearing the input', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/inputs');
  const summary = page.getByTestId('input-summary');

  // Start waiting first, then click, then await.
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByLabel('Upload a document').click();
  const chooser = await chooserPromise;
  await chooser.setFiles(note);
  await expect(summary).toContainText('delivery-note.txt');

  await page.getByLabel('Upload a document').setInputFiles([]);
  await expect(summary).toContainText('"files": []');
});
