// 37.2 --shard and balancing: the docs' balancing rules, the customers table the long spec covers, and the real
// --list output of the four shards in file mode and in fully parallel mode (nothing runs, the split is visible).
import { test } from '@playwright/test';
import { Director, sh, terminal } from '../lib';

const ID = '37-02';
const L = 'course/lessons/37-02-shard-and-how-balancing-works';
const APP = 'http://localhost:4100';

test.beforeAll(() => {
  for (const [name, config] of [['byfile', 'by-file'], ['parallel', 'fully-parallel']]) {
    const runs = [1, 2, 3, 4].map((i) => sh(`npx playwright test -c ${L}/${config}.config.ts --list --shard=${i}/4`));
    for (const r of runs) if (r.code !== 0) throw new Error(r.text);
    terminal(ID, name, ...runs.map((r) => r.text));
  }
});

test('37.2 four shards, two ways of dealing', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 14, async () => {
    await d.docs('https://playwright.dev/docs/test-sharding', /^Sharding tests between multiple machines/, 2);
    await d.docs('https://playwright.dev/docs/test-sharding', /^Balancing Shards/i, 4);
  });

  await d.beat('customers', 14, async () => {
    const ws = await page.request.post(`${APP}/api/test/workspaces`);
    const { users } = await ws.json();
    await page.request.post(`${APP}/api/auth/login`, { data: { email: users.admin.email, password: users.admin.password } });
    await page.goto(`${APP}/customers`);
    await d.point(page.getByText('Showing 1 to 10 of 60 customers'), 2.5);
    await d.click(page.getByRole('button', { name: 'Next' }), 2);
    await d.point(page.getByRole('searchbox', { name: 'Search customers' }), 2);
  });
});
