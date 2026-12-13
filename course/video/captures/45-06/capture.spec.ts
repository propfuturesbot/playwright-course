// 45.6 Keeping test management in sync without depending on it: the lesson's run with the upload pointed at an
// address where nothing listens (127.0.0.1:9). The tests pass, the reporter prints a warning, the exit code stays 0,
// and the JUnit file (the hand-off) is shown in the browser. No real tool, no secret: TM_API_TOKEN is a dummy value
// that only opens the reporter's guard.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, sh, terminal } from '../lib';

const ID = '45-06';
const L = 'course/lessons/45-06-keeping-test-management-in-sync-without-depending-on-it';
const ENV = 'TM_URL=http://127.0.0.1:9 TM_API_TOKEN=not-a-secret GITHUB_REF_NAME=main';

test.beforeAll(() => {
  sh(`rm -rf ${L}/test-results`);
  const run = sh(`${ENV} npx playwright test -c ${L}/sync.config.ts; echo "exit code $?"`);
  if (!run.text.includes('exit code 0')) throw new Error('the run failed:\n' + run.text);
  terminal(ID, 'run', run.text);
});

test('45.6 green run, tool down', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const xml = fs.readFileSync(path.join(REPO, L, 'test-results', 'junit.xml'), 'utf8');
  const esc = xml.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  await d.beat('junit', 16, async () => {
    await page.setContent(
      `<html><head><title>test-results/junit.xml</title></head>` +
        `<body style="margin:0;padding:24px;background:#fff;font:15px/1.5 Menlo,Consolas,monospace">` +
        `<div style="font:600 18px system-ui;margin-bottom:12px">test-results/junit.xml</div>` +
        `<pre id="xml" style="white-space:pre-wrap;margin:0">${esc}</pre></body></html>`,
    );
    await d.pause(2);
    const pre = page.locator('#xml');
    await d.pointText(pre, 'tests="2"', 3);
    await d.pointText(pre, 'C101 orders table', 3);
    await d.pointText(pre, 'C102 dashboard', 3);
  });
});
