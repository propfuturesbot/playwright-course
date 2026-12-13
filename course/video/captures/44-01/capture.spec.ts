// 44.1 saucectl: the GitHub run and the results in Sauce Labs.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '44-01';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123867109']);
});

test('44.1 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 12, async () => {
    await runPage(d, page, '49123867109', 'sauce');
  });

  await d.beat('job', 12, async () => {
    await jobPage(d, page, '49123867109', '151111080037', 'Run saucelabs/saucectl-run-action@v4');
  });

  await d.beat('sauce', 20, async () => {
    await still(page, ID, 'sauce.jpg');
    await d.pause(3);
  });
});
