import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('record a HAR with the tracing API', async ({
  page,
  context,
}, testInfo) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  const harFile = testInfo.outputPath('widgets.har');

  await context.tracing.startHar(harFile, {
    urlFilter: '**/api/widgets/**',
  });
  await page.goto('/dashboard');
  await expect(page.getByText('USD to EUR')).toBeVisible();
  await expect(
    page.getByText('Cloudy in Northbridge'),
  ).toBeVisible();
  await context.tracing.stopHar();

  const har = JSON.parse(fs.readFileSync(harFile, 'utf8'));
  const urls = har.log.entries.map(
    (entry: { request: { url: string } }) => entry.request.url,
  );
  expect(urls.sort()).toEqual([
    'http://localhost:4100/api/widgets/rates',
    'http://localhost:4100/api/widgets/weather',
  ]);
});
