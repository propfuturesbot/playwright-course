import { test, expect } from './fixtures';

test.describe.configure({ mode: 'parallel' });

// Timing: an assertion that retries until the report is ready.
test('the sales report is ready', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
});

// Data: the fixture reset the workspace, so the seed is true.
test('the list counts the seed', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
});

// Parallelism: each test makes its own customer, own email.
for (const who of ['first', 'second']) {
  test(`${who} worker creates a customer`, async (
    { page },
    testInfo,
  ) => {
    const email = `mira-${testInfo.testId}@example.test`;
    const response = await page.request.post('/api/customers', {
      data: { name: 'Mira Santos', email },
    });
    expect(response.status()).toBe(201);
  });
}
