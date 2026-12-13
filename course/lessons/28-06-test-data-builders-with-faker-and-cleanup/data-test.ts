import { test as base, expect } from '@playwright/test';
import { buildCustomer } from './customer-builder';
import type { NewCustomer } from './customer-builder';
import {
  createWorkspace,
  type WorkspaceUsers,
} from '../_shared/workspace';

type Customer = NewCustomer & { id: string };

type TestFixtures = {
  newCustomer: (
    overrides?: Partial<NewCustomer>,
  ) => Promise<Customer>;
};
type WorkerFixtures = { workspace: WorkspaceUsers };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // One workspace per worker: parallel workers never meet.
  workspace: [
    async ({ playwright }, use, workerInfo) => {
      const api = await playwright.request.newContext({
        baseURL: workerInfo.project.use.baseURL,
      });
      const users = await createWorkspace(api);
      await use(users);
      // The broad clean-up: the whole workspace goes.
      await api.delete('/api/test/workspace', {
        headers: { Authorization: `Bearer ${users.admin.token}` },
      });
      await api.dispose();
    },
    { scope: 'worker' },
  ],

  newCustomer: async ({ request, workspace }, use) => {
    const headers = {
      Authorization: `Bearer ${workspace.admin.token}`,
    };
    const created: string[] = [];
    await use(async (overrides = {}) => {
      const response = await request.post('/api/customers', {
        headers,
        data: buildCustomer(overrides),
      });
      expect(response.status()).toBe(201);
      const customer = (await response.json()) as Customer;
      created.push(customer.id);
      return customer;
    });
    // The narrow clean-up: only what this test created.
    for (const id of created) {
      await request.delete(`/api/customers/${id}`, { headers });
    }
  },
});

export { expect };
