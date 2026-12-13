import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

type Account = { email: string; token: string };

export const test = base.extend<
  { headers: Record<string, string>; customersPage: Page },
  { account: Account }
>({
  // Slow: sign up a new workspace. Its own 60 s budget.
  account: [async ({ playwright }, use, workerInfo) => {
    const api = await playwright.request.newContext({
      baseURL: 'http://localhost:4100',
    });
    const email = `owner.${workerInfo.workerIndex}.${Date.now()}`
      + '@example.test';
    const signup = await api.post('/api/auth/signup', {
      data: {
        name: 'Rae Owner',
        email,
        password: 'orderly123',
        workspaceName: `Rae's shop ${workerInfo.workerIndex}`,
      },
    });
    const { token } = await signup.json();
    await use({ email, token });
    await api.dispose();
  }, {
    scope: 'worker',
    timeout: 60_000,
    title: 'sign up a workspace',
  }],

  // A small helper: hidden from the report entirely.
  headers: [async ({ account }, use) => {
    await use({ Authorization: `Bearer ${account.token}` });
  }, { box: true }],

  // The fixture line is hidden, its own steps stay.
  customersPage: [async ({ page, account }, use) => {
    await test.step('sign in', async () => {
      await page.request.post('/api/auth/login', {
        data: { email: account.email, password: 'orderly123' },
      });
    });
    await test.step('open the customers table', async () => {
      await page.goto('/customers');
    });
    await use(page);
  }, { box: 'self' }],
});

export { expect };
