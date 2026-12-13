// 37.6 Measuring: one Orderly run with --add-reporter=perfetto, its HTML report's Speedboard tab (tests sorted by
// duration, the dashboard test on top), then the real perfetto.json opened in the Perfetto UI (one lane per worker).
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '37-06';
const L = 'course/lessons/37-06-measuring-the-speedboard-and-the-perfetto-reporter';
let report: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  const run = sh(`cd ${L} && PLAYWRIGHT_PERFETTO_OUTPUT_DIR=test-results npx playwright test -c speed.config.ts --add-reporter=perfetto`);
  if (run.code !== 0) throw new Error(run.text);
  if (!fs.existsSync(path.join(REPO, L, 'test-results', 'perfetto.json'))) throw new Error('no perfetto.json:\n' + run.text);
  report = await serve(`npx playwright show-report ${L}/playwright-report --port ${await freePort(9323)}`);
  terminal(ID, 'run', run.text, report.text());
});

test.afterAll(() => report?.stop());

test('37.6 the Speedboard and the perfetto timeline', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('report', 10, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Passed/ }), 2);
  });

  await d.beat('speedboard', 16, async () => {
    await d.click(page.getByTitle('Speedboard'), 3);
    await d.point(page.getByText('the sales report finishes loading').first(), 4);
  });

  await d.beat('perfetto', 26, async () => {
    await page.goto('https://ui.perfetto.dev/');
    await page.waitForLoadState('networkidle').catch(() => {});
    await d.pause(3);
    const chooser = page.waitForEvent('filechooser');
    await d.click(page.getByText('Open trace file').first(), 0);
    await (await chooser).setFiles(path.join(REPO, L, 'test-results', 'perfetto.json'));
    await d.pause(5);
    // Further down: the lane whose long slice is the dashboard test.
    await d.point(page.getByText('Worker 3', { exact: false }).first(), 1);
    await d.scroll(400, 5);
  });
});
