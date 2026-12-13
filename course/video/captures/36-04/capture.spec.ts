// 36.4 Artifacts on a real runner: run 49126790601 of .github/workflows/lesson-36-4-artifacts.yml, red on purpose
// (the lesson's deliberate failure). The test step fails, the upload step still runs, and the summary lists the
// playwright-report artifact. The terminal shows the same run through gh, with the retry #1 trace in the report.
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal, stepRow } from '../github';

const ID = '36-04';
const L = 'course/lessons/36-04-artifacts-getting-the-report-and-traces-out-of-the-runner';
const RUN = '49126790601';

test.beforeAll(() => savedTerminal(ID, 'run', `${L}/ci-run.txt`, `${L}/ci-log.txt`));

test('36.4 the report uploaded from a red run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('summary', 12, async () => {
    await openRun(page, RUN);
    await d.point(page.getByText('Failure', { exact: true }).first(), 2.5);
    await d.point(page.getByText('Process completed with exit code 1.'), 2.5);
  });

  await d.beat('steps', 16, async () => {
    await d.click(page.getByRole('link', { name: /^test/ }).last(), 2);
    await d.point(stepRow(page, 'The deliberate failure'), 2);
    await d.point(stepRow(page, 'Run Playwright tests'), 2.5);
    await d.point(stepRow(page, 'Run actions/upload-artifact@v5'), 3);
  });

  await d.beat('artifact', 12, async () => {
    await openRun(page, RUN);
    await d.point(page.getByRole('heading', { name: 'Artifacts', exact: true }), 2);
    await d.point(page.getByText('playwright-report', { exact: true }).first(), 3);
  });

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/ci-intro', /^Downloading the HTML Report/, 3);
    await d.docs('https://playwright.dev/docs/ci-intro', /^Viewing the Trace/, 3);
  });
});
