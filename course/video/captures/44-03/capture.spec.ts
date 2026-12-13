// 44.3 Limits, version lag and cost: the lesson's checks of 44.1's real Sauce folder run locally (terminal), and
// the browser shows the public job page of that real run (49123867109), pinned to Playwright 1.63.0 and green.
// Nothing runs on Sauce here (see ../ci.ts).
import { test } from '@playwright/test';
import { Director, sh, terminal } from '../lib';
import { jobPage, runPage } from '../ci';

const ID = '44-03';
const L = 'course/lessons/44-03-limits-version-lag-and-cost';

test.beforeAll(() => {
  const run = sh(`npx playwright test ${L} --project=chromium --workers=1`);
  if (run.code !== 0) throw new Error('the run failed:\n' + run.text);
  terminal(ID, 'run', run.text);
});

test('44.3 house rules, then the real Sauce run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 12, async () => {
    await runPage(d, page, '49123867109', 'sauce');
  });

  await d.beat('job', 14, async () => {
    await jobPage(d, page, '49123867109', '151111080037', 'Run saucelabs/saucectl-run-action@v4');
  });
});
