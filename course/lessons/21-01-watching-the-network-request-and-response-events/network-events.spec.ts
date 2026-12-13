import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('sorting the customers table calls the API', async ({
  page,
}) => {
  const log: string[] = [];
  page.on('request', (request) => {
    log.push(`>> ${request.method()} ${request.url()}`);
  });
  page.on('response', (response) => {
    log.push(`<< ${response.status()} ${response.url()}`);
  });

  await page.goto('/customers');
  await page.getByRole('button', { name: 'Company' }).click();

  const sorted =
    '<< 200 http://localhost:4100/api/customers' +
    '?page=1&pageSize=10&sort=company&order=asc';
  await expect.poll(() => log).toContain(sorted);
  console.log(log.filter((line) => line.includes('/api/')));
});

test('a 404 and a 500 are answers, a refused call fails', async ({
  page,
}) => {
  const bad: string[] = [];
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400) {
      bad.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => {
    failed.push(`${request.url()} ${request.failure()?.errorText}`);
  });

  await page.goto('/playground/broken');
  await expect.poll(() => bad).toHaveLength(2);
  expect(failed).toEqual([]);

  await page
    .getByRole('button', { name: 'Call a closed port' })
    .click();
  await expect(
    page.getByText('Network request: Failed: no answer'),
  ).toBeVisible();
  await expect.poll(() => failed).toHaveLength(1);
  console.log({ bad, failed });
});

test('ask the page afterwards with page.requests()', async ({
  page,
}) => {
  await page.goto('/customers');
  await expect(
    page.getByText(/^Showing 1 to 10 of \d+ customers$/),
  ).toBeVisible();

  const requests = await page.requests();
  const api = requests
    .map((request) => new URL(request.url()).pathname)
    .filter((path) => path.startsWith('/api/'));
  expect(api).toContain('/api/customers');
});
