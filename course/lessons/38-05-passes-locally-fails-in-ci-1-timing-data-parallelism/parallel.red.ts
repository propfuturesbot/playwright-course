import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Before (parallelism): two tests, two workers, one record.
// Both create the same customer in the same workspace.
test.describe.configure({ mode: 'parallel' });

for (const who of ['first', 'second']) {
  test(`${who} worker creates Mira`, async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    const response = await page.request.post('/api/customers', {
      data: { name: 'Mira Santos', email: 'mira@example.test' },
    });
    expect(response.status()).toBe(201);
  });
}
