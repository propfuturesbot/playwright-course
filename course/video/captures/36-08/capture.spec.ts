// 36.8 Two schedules on real runners: run 49126802737 of lesson-36-8-pr-smoke.yml (only @smoke, 2 tests) and run
// 49126805538 of lesson-36-8-nightly.yml (everything, 3 tests; its file has the 02:00 UTC cron). Both started by hand
// and both upload their report. The terminal shows both runs through gh.
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal } from '../github';

const ID = '36-08';
const L = 'course/lessons/36-08-time-limits-and-schedules-globaltimeout-pr-smoke-nightly-regression';

test.beforeAll(() => savedTerminal(ID, 'run', `${L}/ci-run.txt`, `${L}/ci-log.txt`));

test('36.8 PR smoke and the nightly regression', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/ci', /^Global timeout/, 4);
  });

  await d.beat('smoke', 12, async () => {
    await openRun(page, '49126802737');
    await d.point(page.getByText('Success', { exact: true }).first(), 2);
    await d.point(page.getByText('smoke-report', { exact: true }).first(), 3);
  });

  await d.beat('nightly', 16, async () => {
    await openRun(page, '49126805538/workflow');
    await d.pointText(page.locator('body'), '0 2 * * *', 3);
    await d.pointText(page.locator('body'), 'workflow_dispatch', 2);
    await openRun(page, '49126805538');
    await d.point(page.getByText('regression-report', { exact: true }).first(), 3);
  });
});
