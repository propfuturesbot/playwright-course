// 44.2 Sauce Connect: the GitHub run and the results in Sauce Labs.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '44-02';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123880515']);
});

test('44.2 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, '49123880515', 'sauce');
  });

  await d.beat('job', 16, async () => {
    await jobPage(d, page, '49123880515', '151111119163', 'Run saucelabs/sauce-connect-action@v3');
  });

  await d.beat('sauce', 24, async () => {
    await still(page, ID, 'sauce.jpg');
    await d.pause(3);
  });
});
