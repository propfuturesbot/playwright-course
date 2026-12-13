// 36.2 The official workflow on a real runner: the docs page it is copied from, then the green run of
// .github/workflows/lesson-36-2-workflow-anatomy.yml (run 49126786103): its summary, the job's steps in order and
// the uploaded report. The terminal shows the same run through gh (logs need a sign-in on the web page).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal, stepRow } from '../github';

const ID = '36-02';
const L = 'course/lessons/36-02-workflow-anatomy-the-official-workflow-line-by-line';
const RUN = '49126786103';

test.beforeAll(() => savedTerminal(ID, 'run', `${L}/ci-run.txt`, `${L}/ci-log.txt`));

test('36.2 the official workflow, run on GitHub', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/ci-intro', /^Setting up GitHub Actions/, 3);
    await d.scroll(500, 3);
  });

  await d.beat('summary', 12, async () => {
    await openRun(page, RUN);
    await d.point(page.getByText('Success', { exact: true }).first(), 2.5);
    await d.point(page.getByText('on: workflow_dispatch'), 2);
    await d.point(page.getByRole('link', { name: /^test/ }).last(), 2);
  });

  await d.beat('steps', 22, async () => {
    await d.click(page.getByRole('link', { name: /^test/ }).last(), 2);
    for (const s of ['Run actions/checkout@v6', 'Run actions/setup-node@v6', 'Install dependencies', 'Install Orderly',
      'Install Playwright Browsers', 'Run Playwright tests', 'Run actions/upload-artifact@v5']) {
      await d.point(stepRow(page, s), 1.6);
    }
  });

  await d.beat('artifact', 10, async () => {
    await openRun(page, RUN);
    await d.point(page.getByText('playwright-report', { exact: true }).first(), 3);
  });
});
