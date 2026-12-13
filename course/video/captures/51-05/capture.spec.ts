// 51.5 The red night run on the buggy build: the public GitHub run, the test step's real log lines, and the trace of
// the stale test read as text (real `npx playwright trace` output on the downloaded artifact, kept in this folder).
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, terminal } from '../lib';
import { ciTerminal, jobPage, runPage } from '../ci';

const ID = '51-05';
const RUN = '49136080991';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', [RUN]);
  const part = (name: string) => fs.readFileSync(path.join(__dirname, name), 'utf8');
  terminal(ID, 'trace', part('trace-open.txt'), part('trace-actions.txt'), part('trace-errors.txt'));
});

test('51.5 the red night run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, RUN, 'night-run');
  });

  await d.beat('job', 30, async () => {
    await jobPage(d, page, RUN, '151150037335', 'Run the suite on the buggy build');
  });
});
