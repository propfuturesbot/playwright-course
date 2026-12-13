import { test, expect } from '@playwright/test';

test('the OpenAPI document lists the endpoints', async ({
  request,
}) => {
  const response = await request.get('/api/openapi.json');
  await expect(response).toBeOK();
  const doc = await response.json();

  expect(doc.openapi).toBe('3.1.0');
  expect(Object.keys(doc.paths)).toEqual(
    expect.arrayContaining(['/api/customers', '/api/test/reset']),
  );
  expect(doc.paths['/api/test/reset'].post.summary).toBe(
    "Put the caller's workspace back to the exact seed",
  );
});

test('the API docs page reads it', async ({ page }) => {
  await page.goto('/api/docs');
  await expect(
    page.getByRole('heading', { name: 'Orderly API', level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Customers' }),
  ).toContainText('/api/customers/{id}');
});
