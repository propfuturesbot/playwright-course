// 31.8 Traces and debugging for agents: the lab 3 failure (the clock line removed, for these runs only) paused with
// --debug=cli and its attach message, then `npx playwright trace` reading the trace in the terminal, then the fixed
// test. Text tools only, so the browser shows the docs: the 1.59 release notes and the CLI page.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, sh, shUntil, terminal, withEdit } from '../lib';

const ID = '31-08';
const L = 'course/lessons/31-08-traces-and-debugging-for-agents-debug-cli-and-npx-playwright-trace';
const CLOCK = "  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));\n";

test.beforeAll(async () => {
  const [debug, traced] = await withEdit(`${L}/due-label.spec.ts`, CLOCK, '', async () => [
    await shUntil(`npx playwright test ${L} --project=chromium --debug=cli`, /playwright-cli attach \S+/),
    sh(`npx playwright test ${L} --project=chromium --trace on`),
  ] as const);
  terminal(ID, 'debug', debug);
  const dir = fs.readdirSync(path.join(REPO, 'test-results')).find((e) => e.includes('31-08-trac'));
  if (!dir) throw new Error('no trace:\n' + traced.text);
  const zip = `test-results/${dir}/trace.zip`;
  const open = sh(`npx playwright trace open ${zip}`);
  const actions = sh('npx playwright trace actions');
  const failed = actions.text.split('\n').find((l) => l.includes('✗'))?.match(/^\s*(\d+)\./)?.[1];
  if (!failed) throw new Error('no failed action:\n' + actions.text);
  terminal(ID, 'trace', traced.text, open.text, actions.text);
  terminal(ID, 'errors', sh('npx playwright trace errors').text, sh(`npx playwright trace snapshot ${failed} --phase after`).text, sh('npx playwright trace close').text);
  terminal(ID, 'fixed', sh(`npx playwright test ${L} --project=chromium`).text);
});

test('31.8 a trace read with text tools', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const notes = 'https://playwright.dev/docs/release-notes';

  await d.beat('notes-159', 14, async () => {
    await d.docs(notes, /^Version 1\.59/, 4);
  });
  await d.beat('cli', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-cli', /^Run Tests/, 2);
    await d.pointText(page.locator('article'), '--debug', 3);
  });
  await d.beat('trace-cli', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-cli', /^Trace Viewer/, 4);
  });
  await d.beat('fixed', 8, async () => {
    await d.docs(notes, /^Version 1\.59/, 3);
  });
});
