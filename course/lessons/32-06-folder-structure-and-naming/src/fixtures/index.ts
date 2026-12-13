import { test as base } from '@playwright/test';
import { signIn } from '../../../_shared/sign-in';

export { expect } from '@playwright/test';

// The skeleton's one fixture so far: every page starts signed
// in as the demo admin. Each later layer adds its fixtures here.
export const test = base.extend({
  page: async ({ page }, use) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await use(page);
  },
});
