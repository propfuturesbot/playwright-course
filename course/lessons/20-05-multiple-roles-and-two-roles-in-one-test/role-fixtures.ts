import { test as base } from '@playwright/test';
import type { Page } from '@playwright/test';
import { authFile } from './auth-files';

type RolePages = {
  adminPage: Page;
  viewerPage: Page;
};

// Each fixture owns its context: set up, hand over, close.
export const test = base.extend<RolePages>({
  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: authFile.admin,
    });
    await use(await context.newPage());
    await context.close();
  },
  viewerPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: authFile.viewer,
    });
    await use(await context.newPage());
    await context.close();
  },
});

export { expect } from '@playwright/test';
