// 1.3 Preview: the CI run and the trace. Run 49148466583 of .github/workflows/lesson-1-3-ci-trace.yml: the lesson's
// checkout test on Orderly's buggy build, red on GitHub Actions. The capture shows the public run pages, the real log
// lines of the test step (run-<run>.txt, see ../ci.ts), then the playwright-report artifact of that run, downloaded
// with `gh run download 49148466583` and kept here as playwright-report.zip, in show-report with the retry's trace.
import { test } from '@playwright/test';
import { Director, freePort, serve, terminal } from '../lib';
import { openRun, stepRow } from '../github';
import fs from 'node:fs';
import path from 'node:path';

const ID = '01-03';
const RUN = '49148466583';
const ZIP = 'course/video/captures/01-03/playwright-report.zip';
let report: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  const log = `gh run view ${RUN} --log\n` + fs.readFileSync(path.join(__dirname, `run-${RUN}.txt`), 'utf8');
  const port = await freePort(9323);
  report = await serve(`npx playwright show-report ${ZIP}${port === 9323 ? '' : ` --port ${port}`}`);
  terminal(ID, 'ci', log);
  terminal(ID, 'report', report.text());
});

test.afterAll(() => report?.stop());

test('1.3 the red run, the report and the trace', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await openRun(page, RUN);
    await d.point(page.getByText('Failure', { exact: true }).first(), 2.5);
    await d.point(page.getByText('Process completed with exit code 1.'), 2.5);
    await d.point(page.getByText('playwright-report', { exact: true }).first(), 3);
  });

  await d.beat('job', 14, async () => {
    await d.click(page.getByRole('link', { name: /^test/ }).last(), 2);
    await d.point(stepRow(page, 'Run Playwright tests'), 3);
    await d.point(stepRow(page, 'Run actions/upload-artifact@v5'), 3);
  });

  await d.beat('report', 14, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Failed/ }), 2);
    await d.click(page.getByRole('link', { name: 'a placed order keeps the total of its lines' }), 2.5);
    const error = page.locator('.test-error-view').first();
    await d.pointText(error, 'Expected:', 2);
    await d.pointText(error, 'Received:', 2.5);
  });

  await d.beat('retry', 10, async () => {
    await d.click(page.getByRole('tab', { name: 'Retry #1' }), 2.5);
    await d.point(page.getByRole('link', { name: 'View Trace' }).first(), 2.5);
  });

  await d.beat('trace', 20, async () => {
    await d.click(page.getByRole('link', { name: 'View Trace' }).first(), 3);
    await page.getByRole('tree').waitFor();
    const action = (name: string | RegExp) => page.getByRole('treeitem', { name }).first();
    await d.click(action(/^Click .*Place order/), 2.5);
    await d.click(action(/^Expect "toHaveText"/), 3);
    await d.click(page.getByRole('tab', { name: /^Network/, exact: true }), 2);
    await d.click(page.getByRole('listbox', { name: 'Network requests' }).getByRole('option', { name: /orders POST/ }), 2);
    await d.click(page.getByText('Response', { exact: true }).last(), 2);
    await d.pointText(page.locator('.network-request-details, body').last(), '"lineTotal"', 4);
  });

  await d.beat('docs', 10, async () => {
    await d.docs('https://playwright.dev/docs/trace-viewer-intro', /^Introduction/, 3);
  });
});
