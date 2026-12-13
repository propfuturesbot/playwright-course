import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

type Customer = { id: string; name: string };

export const test = base.extend<{
  workspace: WorkspaceUsers;
  customer: Customer;
  customersPage: Page;
}>({
  workspace: async ({ request }, use) => {
    console.log('workspace: setup');
    const users = await createWorkspace(request);
    await use(users);
    console.log('workspace: teardown');
    await request.delete('/api/test/workspace', {
      headers: { Authorization: `Bearer ${users.admin.token}` },
    });
  },

  // Needs workspace, so workspace is set up first.
  customer: async ({ request, workspace }, use) => {
    console.log('customer: setup');
    const auth = `Bearer ${workspace.admin.token}`;
    const created = await request.post('/api/customers', {
      headers: { Authorization: auth },
      data: { name: 'Noa Quill', email: 'noa@example.test' },
    });
    const customer: Customer = await created.json();
    await use(customer);
    console.log('customer: teardown');
    await request.delete(`/api/customers/${customer.id}`, {
      headers: { Authorization: auth },
    });
  },

  // Needs customer, so it comes last and goes first.
  customersPage: async ({ page, workspace, customer }, use) => {
    console.log('customersPage: setup');
    await signIn(page, workspace.admin);
    await page.goto(`/customers?q=${customer.name}`);
    await use(page);
    console.log('customersPage: teardown');
  },
});

export { expect };
