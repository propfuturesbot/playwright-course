import { test as base, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

export type Role = 'admin' | 'manager' | 'viewer';
export type RoleOptions = { defaultRole: Role };

export const test = base.extend<RoleOptions>({
  // An option: the config can set it per project.
  defaultRole: ['admin', { option: true }],

  // Override the built-in page: signed in, on the dashboard.
  page: async ({ page, defaultRole }, use) => {
    await signIn(page, {
      email: `${defaultRole}@orderly.test`,
      password: 'orderly123',
    });
    await page.goto('/dashboard');
    await use(page);
  },
});

export { expect };
