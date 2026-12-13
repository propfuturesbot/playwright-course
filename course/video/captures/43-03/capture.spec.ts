// 43.3 BrowserStack Local: the GitHub run and the build in the dashboard.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '43-03';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123875386']);
});

test('43.3 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 12, async () => {
    await runPage(d, page, '49123875386', 'browserstack');
  });

  await d.beat('job', 12, async () => {
    await jobPage(d, page, '49123875386', '151111103009', 'Run on BrowserStack through the tunnel');
  });

  await d.beat('dashboard', 20, async () => {
    await still(page, ID, 'bs-433.jpg');
    await d.pause(3);
  });
});
