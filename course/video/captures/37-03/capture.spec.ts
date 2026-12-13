// 37.3 Matrix sharding: the real Actions run of lesson-37-3-shards.yml (four shard jobs from one job definition, run
// 49127013539, public page, no sign-in), the CLI docs row of --pass-with-no-tests, and the real "No tests found" run and its fix.
// The gh output was captured on the course machine (workers have no GitHub token) and is kept in the lesson folder.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, sh, terminal } from '../lib';

const ID = '37-03';
const L = 'course/lessons/37-03-matrix-sharding-in-github-actions-and-pass-with-no-tests';
const RUN = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49127013539';

test.beforeAll(() => {
  terminal(ID, 'ci', fs.readFileSync(path.join(REPO, L, 'ci-run.txt'), 'utf8'));
  const red = sh(`npx playwright test -c ${L}/shards.config.ts --grep @release-blocker --shard=1/4; echo "exit code $?"`);
  if (!red.text.includes('exit code 1')) throw new Error('the empty filter passed:\n' + red.text);
  const fixed = sh(`npx playwright test -c ${L}/shards.config.ts --grep @release-blocker --shard=1/4 --pass-with-no-tests; echo "exit code $?"`);
  terminal(ID, 'notests', red.text, fixed.text);
});

test('37.3 four shard jobs, then no tests found', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 16, async () => {
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('Matrix: playwright-tests').first(), 2);
    await d.click(page.getByText('Show all jobs').first(), 3);
  });

  await d.beat('jobs', 14, async () => {
    for (const n of [1, 2, 3, 4]) await d.point(page.getByRole('link', { name: `playwright-tests (${n}, 4)` }).first(), 1.5);
    await d.click(page.getByRole('link', { name: 'playwright-tests (3, 4)' }).first(), 3);
    await d.point(page.getByText('Run shard 3').first(), 2.5);
  });

  await d.beat('notes', 14, async () => {
    await page.goto('https://playwright.dev/docs/test-cli');
    await page.waitForLoadState('networkidle').catch(() => {});
    await d.pause(1.5);
    await d.pointText(page.locator('article').first(), 'Makes test run succeed even if no tests were found', 5);
  });
});
