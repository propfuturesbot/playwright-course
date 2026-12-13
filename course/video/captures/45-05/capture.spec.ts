// 45.5 Case IDs in titles: two public GitHub runs (mode right, then mode wrong), the real log lines of both, and
// blurred stills of TestRail run 14 and one of its tests with two results (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, runPage, still } from '../ci';

const ID = '45-05';
const RIGHT = '49159029288';
const WRONG = '49159169865';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', [RIGHT, WRONG]);
});

test('45.5 the real runs', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, RIGHT);
  });

  await d.beat('testrail', 20, async () => {
    await still(page, ID, 'tr-run14.jpg');
    await d.pause(3);
  });

  await d.beat('results', 20, async () => {
    await still(page, ID, 'tr-results.jpg');
    await d.pause(3);
  });

  await d.beat('wrong', 20, async () => {
    await runPage(d, page, WRONG);
  });
});
