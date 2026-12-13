// 45.4 TestRail with trcli: the public GitHub run, the real log lines of the test and upload steps, and blurred stills
// of the run and the cases trcli created in TestRail (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage, still } from '../ci';

const ID = '45-04';
const RUN = '49158745088';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', [RUN]);
});

test('45.4 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, RUN);
  });

  await d.beat('job', 18, async () => {
    await jobPage(d, page, RUN, '151222382467', 'Upload the results to TestRail');
  });

  await d.beat('testrail', 24, async () => {
    await still(page, ID, 'tr-run13.jpg');
    await d.pause(3);
  });

  await d.beat('cases', 18, async () => {
    await still(page, ID, 'tr-cases.jpg');
    await d.pause(3);
  });
});
