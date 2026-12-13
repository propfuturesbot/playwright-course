// 42.3 Datadog flaky-test features: the red GitHub run, the retries and Flaky Management.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '42-03';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123698094']);
});

test('42.3 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 12, async () => {
    await runPage(d, page, '49123698094');
  });

  await d.beat('job', 12, async () => {
    await jobPage(d, page, '49123698094', '151110549244', 'Run the toast test (reported to Datadog)');
  });

  await d.beat('datadog', 18, async () => {
    await still(page, ID, 'dd-runs.jpg');
    await d.pause(3);
  });

  await d.beat('flaky', 18, async () => {
    await still(page, ID, 'dd-flaky.jpg');
    await d.pause(3);
  });
});
