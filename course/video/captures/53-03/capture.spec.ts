// 53.3 The capstone in GitHub Actions: the public run (green, with the buggy job red under continue-on-error), the
// buggy job's steps, and the real log lines of its test step.
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, jobPage, runPage } from '../ci';

const ID = '53-03';
const RUN = '49136083947';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', [RUN]);
});

test('53.3 the capstone run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 16, async () => {
    await runPage(d, page, RUN, 'suite (buggy)');
  });

  await d.beat('job', 24, async () => {
    await jobPage(d, page, RUN, '151150048110', 'Run the capstone suite');
  });
});
