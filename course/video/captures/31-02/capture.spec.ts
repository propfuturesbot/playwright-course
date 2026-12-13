// 31.2 Trace modes: one flaky Orderly test (retries: 2) run under three modes, the trace files each leaves counted
// in the real terminal, beside the docs' trace-mode table; then the trap: on-first-retry with no retries.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, sh, terminal, withEdit } from '../lib';

const ID = '31-02';
const L = 'course/lessons/31-02-trace-modes-all-seven-and-where-to-use-each';
const C = `${L}/trace-modes.config.ts`;
const run = (mode: string, out: string) => {
  fs.rmSync(path.join(REPO, 'test-results', out), { recursive: true, force: true });
  return [sh(`npx playwright test -c ${C} --trace ${mode} --output test-results/${out}`).text, sh(`find test-results/${out} -name trace.zip`).text];
};

test.beforeAll(async () => {
  terminal(ID, 'on', ...run('on', 'trace-on'));
  terminal(ID, 'retain', ...run('retain-on-failure', 'trace-retain-on-failure'));
  terminal(ID, 'first-retry', ...run('on-first-retry', 'trace-on-first-retry'));
  // The lesson's deliberate failure: retries 0, for this run only.
  const trap = withEdit(`${L}/flaky-orders.spec.ts`, 'test.describe.configure({ retries: 2 });', 'test.describe.configure({ retries: 0 });', () =>
    run('on-first-retry', 'trace-no-retries'),
  );
  terminal(ID, 'trap', ...trap, sh('find test-results/trace-no-retries -name trace.zip | wc -l').text);
});

test('31.2 trace modes, counted', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const table = page.locator('article table').filter({ hasText: 'first run + retry' }).first();
  const row = (mode: string) => table.locator('tr').filter({ hasText: `'${mode}'` }).first();

  await d.beat('table', 16, async () => {
    await d.docs('https://playwright.dev/docs/test-use-options', /^Recording Options/, 1.5);
    await table.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await d.pause(1.5);
    await d.point(table.locator('tr').first(), 2.5);
    await d.point(row('on'), 3);
  });
  await d.beat('retain', 12, async () => {
    await d.point(row('retain-on-failure'), 4);
  });
  await d.beat('first-retry', 12, async () => {
    await d.point(row('on-first-retry'), 4);
  });
  await d.beat('trap', 14, async () => {
    await d.point(row('on-first-retry'), 2);
    await d.point(row('off'), 3);
  });
});
