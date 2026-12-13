import { test as base, type Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import {
  createWorkspace,
  type WorkspaceUsers,
} from '../_shared/workspace';

type RoleFixtures = {
  users: WorkspaceUsers;
  adminPage: Page;
  managerPage: Page;
  viewerPage: Page;
};

// One fresh workspace per test, and one signed-in page per role.
// Each page has its own browser context, so its own cookies.
export const test = base.extend<RoleFixtures>({
  users: async ({ request }, use) => {
    await use(await createWorkspace(request));
  },
  adminPage: async ({ browser, users }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await signIn(page, users.admin);
    await use(page);
    await context.close();
  },
  managerPage: async ({ browser, users }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await signIn(page, users.manager);
    await use(page);
    await context.close();
  },
  viewerPage: async ({ browser, users }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await signIn(page, users.viewer);
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
