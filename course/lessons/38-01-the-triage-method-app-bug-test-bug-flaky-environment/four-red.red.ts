import { test, expect } from '@playwright/test';
import type { Page, APIRequestContext } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

async function signedIn(page: Page, request: APIRequestContext) {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
}

// 1. A planted defect: Orderly's fault switch makes its
// customers API answer 500.
test('the customers table opens', async ({ page, request }) => {
  await signedIn(page, request);
  await page.route('**/api/customers*', (route) =>
    route.continue({
      headers: {
        ...route.request().headers(),
        'x-orderly-fail': '500',
      },
    }),
  );
  const list = page.waitForResponse('**/api/customers*');
  await page.goto('/customers');
  expect((await list).status()).toBe(200);
});

// 2. A wrong assumption: Export CSV is a button, not a link.
test('export the customers', async ({ page, request }) => {
  await signedIn(page, request);
  await page.goto('/customers');
  await expect(
    page.getByRole('link', { name: 'Export CSV' }),
  ).toBeVisible();
});

// 3. Fails on the first try, passes on the retry.
test.describe(() => {
  test.describe.configure({ retries: 1 });

  test('the dashboard loads', async ({ page, request }) => {
    await signedIn(page, request);
    await page.goto('/dashboard');
    expect(test.info().retry, 'first try loses').toBe(1);
  });
});

// 4. Nothing answers on this port: the app never started.
test('the health check answers', async ({ request }) => {
  const health = await request.get(
    'http://localhost:4199/api/health',
  );
  expect(health.ok()).toBe(true);
});
