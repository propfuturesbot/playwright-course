// 42.2 Datadog agentless: the real GitHub run and the runs in Datadog.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '42-02';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123511746']);
});

test('42.2 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, '49123511746');
  });

  await d.beat('job', 16, async () => {
    await jobPage(d, page, '49123511746', '151109952187', 'Run Playwright tests (reported to Datadog)');
  });

  await d.beat('datadog', 24, async () => {
    await still(page, ID, 'dd-runs.jpg');
    await d.pause(3);
  });
});
