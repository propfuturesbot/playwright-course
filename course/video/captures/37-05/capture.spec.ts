// 37.5 Workers and cost: the real Actions run of lesson-37-5-workers.yml (run 49127018452: one runner each at 1, 2
// and 4 workers) and its usage page, then the four one-worker shards of the 37.3 run (49127013539) with their job
// times. Public pages, no sign-in. The gh output was captured on the course machine and is kept in the lesson folder.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, terminal } from '../lib';

const ID = '37-05';
const L = 'course/lessons/37-05-workers-runner-size-and-cost';
const WORKERS = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49127018452';
const SHARDS = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49127013539';

test.beforeAll(() => {
  terminal(ID, 'ci', fs.readFileSync(path.join(REPO, L, 'ci-run.txt'), 'utf8'));
});

test('37.5 one runner at 1, 2 and 4 workers, then four shards', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('workers', 16, async () => {
    await page.goto(WORKERS);
    await d.pause(2);
    await d.click(page.getByText('Show all jobs').first(), 2);
    for (const n of [1, 2, 4]) await d.point(page.getByRole('link', { name: `workers ${n}` }).first(), 2);
  });

  await d.beat('usage', 14, async () => {
    await d.click(page.getByRole('link', { name: 'Usage' }).first(), 3);
    await d.scroll(300, 4);
  });

  await d.beat('shards', 16, async () => {
    await page.goto(SHARDS);
    await d.pause(2);
    await d.click(page.getByText('Show all jobs').first(), 2);
    await d.click(page.getByRole('link', { name: 'Usage' }).first(), 3);
    await d.scroll(300, 4);
  });
});
