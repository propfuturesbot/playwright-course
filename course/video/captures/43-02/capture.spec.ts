// 43.2 BrowserStack first run: the GitHub run and the build in the dashboard.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '43-02';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123450586']);
});

test('43.2 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 12, async () => {
    await runPage(d, page, '49123450586', 'browserstack');
  });

  await d.beat('job', 12, async () => {
    await jobPage(d, page, '49123450586', '151109760627', 'Run on BrowserStack');
  });

  await d.beat('dashboard', 20, async () => {
    await still(page, ID, 'bs-432.jpg');
    await d.pause(3);
  });
});
