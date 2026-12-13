import { test as base, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { CustomersClient } from './customers-client';

type Fixtures = { customers: CustomersClient };

// customers: the API client, signed in as a manager of a
// fresh seeded workspace (60 customers, cus_001 to cus_060).
export const test = base.extend<Fixtures>({
  customers: async ({ playwright, request, baseURL }, use) => {
    const users = await createWorkspace(request);
    const api = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Authorization: `Bearer ${users.manager.token}`,
      },
    });
    await use(new CustomersClient(api));
    await api.dispose();
  },
});

export { expect };
