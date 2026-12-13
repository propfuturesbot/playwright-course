import { test as base } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

export type Role = 'admin' | 'manager' | 'viewer';

export type TestOptions = {
  role: Role;
};

export const test = base.extend<TestOptions>({
  // An option: the default, unless a project sets another.
  role: ['viewer', { option: true }],

  // The page arrives signed in as the project's role.
  page: async ({ page, role }, use) => {
    await signIn(page, {
      email: `${role}@orderly.test`,
      password: 'orderly123',
    });
    await use(page);
  },
});

export { expect } from '@playwright/test';
