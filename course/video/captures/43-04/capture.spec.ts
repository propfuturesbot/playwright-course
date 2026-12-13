// 43.4 A real Android phone: the GitHub run and the build in the dashboard.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '43-04';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123877823']);
});

test('43.4 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, '49123877823', 'browserstack');
  });

  await d.beat('job', 16, async () => {
    await jobPage(d, page, '49123877823', '151111110955', 'Run on BrowserStack (phone and desktop)');
  });

  await d.beat('dashboard', 24, async () => {
    await still(page, ID, 'bs-434.jpg');
    await d.pause(3);
  });
});
