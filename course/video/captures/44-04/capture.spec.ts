// 44.4 BrowserStack, Sauce Labs, Playwright Workspaces or self-hosted: the lesson's comparison runs locally
// (terminal: the same test file, each vendor's version pin, and a self-hosted run-server), and the browser shows the
// public pages of the two real vendor runs of that same test: 43.2 on BrowserStack (49123450586) and 44.1 on Sauce
// (49123867109). Nothing runs on a vendor here (see ../ci.ts).
import { test } from '@playwright/test';
import { Director, sh, terminal } from '../lib';
import { runPage } from '../ci';

const ID = '44-04';
const L = 'course/lessons/44-04-browserstack-sauce-labs-playwright-workspaces-or-self-hosted';

test.beforeAll(() => {
  const run = sh(`npx playwright test ${L} --project=chromium --workers=1`);
  if (run.code !== 0) throw new Error('the run failed:\n' + run.text);
  terminal(ID, 'run', run.text);
});

test('44.4 one test, two vendors', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('browserstack', 12, async () => {
    await runPage(d, page, '49123450586', 'browserstack');
  });

  await d.beat('sauce', 12, async () => {
    await runPage(d, page, '49123867109', 'sauce');
  });
});
