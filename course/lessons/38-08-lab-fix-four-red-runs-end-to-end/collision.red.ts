import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Red run 2, test bug in the data: two parallel tests create
// the same customer in the shared demo workspace.
test.describe.configure({ mode: 'parallel' });

for (const who of ['first', 'second']) {
  test(`${who} test adds Lena`, async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    const response = await page.request.post('/api/customers', {
      data: { name: 'Lena Park', email: 'lena@example.test' },
    });
    expect(response.status()).toBe(201);
  });
}
