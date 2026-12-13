// 37.1 Workers versus shards: the lesson suite run locally with two workers, then cut into two shards (real terminal
// output), the docs on workers and on sharding, and the real Actions run of lesson-37-1-workers-vs-shards.yml
// (run 49131710368, public page, no sign-in): one runner with two workers beside two shard jobs.
// The gh output was captured on the course machine (workers have no GitHub token) and is kept in the lesson folder.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, sh, terminal } from '../lib';

const ID = '37-01';
const L = 'course/lessons/37-01-workers-versus-shards';
const RUN = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49131710368';

test.beforeAll(() => {
  const runs = [
    `WORKERS=2 npx playwright test -c ${L}/workers.config.ts`,
    `npx playwright test -c ${L}/workers.config.ts --shard=1/2`,
    `npx playwright test -c ${L}/workers.config.ts --shard=2/2`,
  ].map((cmd) => sh(cmd));
  for (const r of runs) if (r.code !== 0) throw new Error('a local run failed:\n' + r.text);
  terminal(ID, 'local', ...runs.map((r) => r.text));
  terminal(ID, 'ci', fs.readFileSync(path.join(REPO, L, 'ci-run.txt'), 'utf8'));
});

test('37.1 workers on one machine, shards across machines', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('workers', 14, async () => {
    await d.docs('https://playwright.dev/docs/test-parallel', 'Introduction', 3);
    await d.pointText(page.locator('article').first(), 'several worker processes that run at the same time', 4);
  });

  await d.beat('ci-advice', 12, async () => {
    await d.docs('https://playwright.dev/docs/ci', 'Workers', 3);
    await d.pointText(page.locator('article').first(), 'We recommend setting', 4);
  });

  await d.beat('shards', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-sharding', 'Introduction', 3);
    await d.pointText(page.locator('article').first(), 'running tests on multiple machines simultaneously', 4);
  });

  await d.beat('run', 16, async () => {
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('one-runner').first(), 2.5);
    await d.point(page.getByText('Matrix: shards').first(), 2.5);
    await d.click(page.getByText('Show all jobs').first(), 3);
  });

  await d.beat('jobs', 14, async () => {
    for (const n of [1, 2]) await d.point(page.getByRole('link', { name: `shards (${n}, 2)` }).first(), 2);
    await d.click(page.getByRole('link', { name: 'shards (2, 2)' }).first(), 3);
    await d.point(page.getByText('Shard 2 of 2').first(), 3);
  });
});
