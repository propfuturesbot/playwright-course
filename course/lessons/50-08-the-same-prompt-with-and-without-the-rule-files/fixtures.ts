import { test as base, expect } from '@playwright/test';
import {
  createWorkspace,
  type WorkspaceUsers,
} from '../_shared/workspace';
import { CustomerDetailPage } from './pages/customer-detail.page';

type Fixtures = {
  users: WorkspaceUsers;
  customerDetail: CustomerDetailPage;
};

export const test = base.extend<Fixtures>({
  // A fresh, seeded workspace for every test.
  users: async ({ request }, use) => {
    await use(await createWorkspace(request));
  },
  customerDetail: async ({ page }, use) => {
    await use(new CustomerDetailPage(page));
  },
});

export { expect };
