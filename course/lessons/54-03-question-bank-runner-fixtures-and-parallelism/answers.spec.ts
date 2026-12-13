import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import config from '../../../playwright.config';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

// Test fixtures first, worker fixtures second.
const test = base.extend<
  { adminPage: Page },
  { users: WorkspaceUsers }
>({
  // Worker scope: one fresh workspace per worker.
  users: [async ({ playwright }, use, workerInfo) => {
    const worker = workerInfo.workerIndex;
    console.log(`users: setup in worker ${worker}`);
    const api = await playwright.request.newContext({
      baseURL: workerInfo.project.use.baseURL,
    });
    await use(await createWorkspace(api));
    console.log(`users: teardown in worker ${worker}`);
    await api.dispose();
  }, { scope: 'worker' }],

  // Test scope: a fresh signed-in page for every test.
  adminPage: async ({ page, users }, use) => {
    await signIn(page, users.admin);
    await use(page);
  },
});

test('fixtures: own workspace, own page', {
  tag: '@smoke',
}, async ({ adminPage }, testInfo) => {
  console.log(`test 1 in worker ${testInfo.workerIndex}`);
  console.log(`tags: ${testInfo.tags.join(', ')}`);
  await adminPage.goto('/customers');
  await expect(
    adminPage.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});

test.describe('after a failure', () => {
  test.describe.configure({ retries: 1 });

  test('a new worker runs the retry', async ({ users }, t) => {
    console.log(`attempt ${t.retry}, worker ${t.workerIndex}`);
    expect(users.viewer.role).toBe('viewer');
    expect(t.retry, 'fails once, passes on retry').toBe(1);
  });
});

test('slow triples the timeout', async ({}, testInfo) => {
  test.slow();
  console.log(`timeout: ${testInfo.timeout} ms`);
  expect(testInfo.timeout).toBe(90_000);
});

test('the config behind the answers', () => {
  const server = config.webServer as { url: string };
  console.log(`fullyParallel: ${config.fullyParallel}`);
  console.log(`webServer waits for: ${server.url}`);
  console.log(`trace: ${config.use?.trace}`);
  expect(config.fullyParallel).toBe(true);
});
