import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The programs this worker process has started itself
// (leaving out the ps we run to ask).
function started(): string {
  const names = execFileSync('ps', ['-A', '-o', 'ppid=,comm='])
    .toString()
    .split('\n')
    .map((line) => line.trim().split(/\s+/))
    .filter(([ppid]) => ppid === String(process.pid))
    .map(([, ...comm]) => basename(comm.join(' ')))
    .filter((name) => name !== 'ps');
  return names.length ? [...new Set(names)].join(', ') : 'nothing';
}

function whoAmI(): void {
  const { workerIndex } = test.info();
  console.log(
    `worker ${workerIndex}: pid ${process.pid},` +
      ` parent ${process.ppid}, started ${started()}`,
  );
}

test('the customers page, in a browser', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers');
  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
  whoAmI();
});

test('the customers API, no browser', async ({ request }) => {
  const users = await createWorkspace(request);
  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  expect(response.status()).toBe(200);
  whoAmI();
});
