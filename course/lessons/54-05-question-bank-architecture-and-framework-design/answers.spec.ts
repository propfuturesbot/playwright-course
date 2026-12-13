import {
  test as base,
  expect as baseExpect,
} from '@playwright/test';
import type { APIResponse, Locator, Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

// Page object: locators assigned in the constructor.
class CustomersPage {
  readonly search: Locator;
  readonly names: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByLabel('Search customers');
    this.names = page
      .getByRole('table', { name: 'Customers' })
      .getByRole('rowheader');
  }

  async open() {
    await this.page.goto('/customers');
  }

  async find(text: string) {
    await this.search.fill(text);
  }
}

// Fixtures: lazy, each test gets only what it asks for.
const test = base.extend<{
  users: WorkspaceUsers;
  customers: CustomersPage;
}>({
  users: async ({ request }, use) => {
    console.log('fixture: fresh workspace');
    await use(await createWorkspace(request));
  },
  customers: async ({ page, users }, use) => {
    console.log('fixture: signed-in customers page');
    await signIn(page, users.admin);
    await use(new CustomersPage(page));
  },
});

// Custom matcher: one name for a check that keeps repeating.
const expect = baseExpect.extend({
  async toBeRefused(response: APIResponse, status: number) {
    const actual = response.status();
    return {
      pass: actual === status,
      name: 'toBeRefused',
      message: () => `expected ${status}, got ${actual}`,
    };
  },
});

test('tests hold no locators', async ({ customers }) => {
  await customers.open();
  await customers.find('Abbot');
  await expect(customers.names).toHaveCount(5);
});

test('a matcher for a repeated rule', async ({
  request,
  users,
}) => {
  const response = await request.delete('/api/customers/cus_030', {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
  });
  await expect(response).toBeRefused(403);
});

test('one run, from the inside', async ({}, info) => {
  console.log(`project ${info.project.name}`);
  console.log(`worker ${info.workerIndex}`);
  console.log(`file ${info.file.split('/').pop()}`);
  expect(info.project.name).toBe('chromium');
});
