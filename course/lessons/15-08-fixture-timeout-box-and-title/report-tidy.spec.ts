import { test, expect } from './fixtures';

test('my workspace starts with the seed', async ({
  customersPage,
  headers,
  request,
}) => {
  await expect(
    customersPage.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();

  const response = await request.get('/api/me', { headers });
  expect((await response.json()).user.name).toBe('Rae Owner');
});
