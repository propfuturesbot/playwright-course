import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

export type CustomersPage = {
  page: Page;
  // Emails of customers the test created, for the teardown.
  created: string[];
};

export const test = base.extend<{ customersPage: CustomersPage }>({
  customersPage: async ({ page }, use) => {
    // Setup: everything before use().
    console.log('fixture: setup');
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('/customers');
    const customersPage = { page, created: [] as string[] };

    // The test runs while the fixture waits on this line.
    await use(customersPage);

    // Teardown: everything after use().
    console.log('fixture: teardown');
    for (const email of customersPage.created) {
      const found = await page.request.get('/api/customers', {
        params: { q: email },
      });
      for (const { id } of (await found.json()).items) {
        const url = `/api/customers/${id}`;
        const gone = await page.request.delete(url);
        await expect(gone).toBeOK();
      }
    }
  },
});

export { expect };
