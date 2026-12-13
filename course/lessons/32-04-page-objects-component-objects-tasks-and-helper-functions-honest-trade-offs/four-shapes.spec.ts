import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// One task, four shapes: find Avery Calloway's row.
const NAME = 'Avery Calloway';

// 1. Helper function: cheap, until three pages copy it.
async function findRow(page: Page, name: string) {
  await page.getByLabel('Search customers').fill(name);
  return page.getByRole('row').filter({ hasText: name });
}

// 2. Component object: the table only, from its own root.
class CustomersTable {
  constructor(private readonly root: Locator) {}

  row(name: string): Locator {
    return this.root.getByRole('row').filter({ hasText: name });
  }
}

// 3. Page object: one page, built from components.
class CustomersPage {
  readonly table: CustomersTable;

  constructor(private readonly page: Page) {
    this.table = new CustomersTable(page.getByRole('table'));
  }

  async search(name: string): Promise<void> {
    await this.page.getByLabel('Search customers').fill(name);
  }
}

// 4. Task (Screenplay style): a named step, then performed.
const FindCustomer = (name: string) => ({
  name: `find ${name}`,
  performAs: async (page: Page) => {
    const customers = new CustomersPage(page);
    await customers.search(name);
    return customers.table.row(name);
  },
});

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers');
});

test('1. a helper function', async ({ page }) => {
  const row = await findRow(page, NAME);
  await expect(row).toContainText('Granite Peak Tools');
});

test('2 and 3. a page object with a table component', async ({
  page,
}) => {
  const customers = new CustomersPage(page);
  await customers.search(NAME);
  await expect(customers.table.row(NAME)).toBeVisible();
});

test('4. a task', async ({ page }) => {
  const task = FindCustomer(NAME);
  const row = await task.performAs(page);
  console.log(`performed: ${task.name}`);
  await expect(row).toContainText('Granite Peak Tools');
});
