import { readFile } from 'node:fs/promises';
import { test, expect } from './fixtures';

test('a refused customer leaves its evidence', async ({
  api,
}) => {
  const { status, body } = await test.step(
    'create a customer with a bad email',
    () =>
      api.post('/api/customers', {
        name: 'Mina Ortiz',
        email: 'not-an-email',
      }),
  );

  expect(status).toBe(422);
  expect(body.error.code).toBe('validation_error');
});

test('the exported CSV goes into the report', async ({
  page,
}, testInfo) => {
  await page.goto('/customers');

  const file = await test.step('export the customers', async () => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const download = await downloadPromise;
    const path = testInfo.outputPath('customers.csv');
    await download.saveAs(path);
    return path;
  });

  await testInfo.attach('customers.csv', {
    path: file,
    contentType: 'text/csv',
  });

  const lines = (await readFile(file, 'utf8')).trim().split('\r\n');
  expect(lines).toHaveLength(61);
});
