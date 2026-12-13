import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Record everything, keep it only for a failed attempt.
test.use({
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
  screenshot: 'only-on-failure',
});
test.describe.configure({ retries: 1 });

test('save a customer', async ({ page, request }, testInfo) => {
  console.log(`test in worker process ${process.pid}`);
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  if (testInfo.retry === 0) {
    // PLANTED for this lecture: the first attempt's API calls
    // answer 500, so the save fails and artifacts are kept.
    await page.addInitScript(() =>
      localStorage.setItem('orderly.fail', '500'),
    );
  }

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
});
