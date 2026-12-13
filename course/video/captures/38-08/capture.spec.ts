// 38.8 Lab: the real red runs on GitHub Actions (lesson-38-8-lab.yml: the lab config's three red runs, among them
// the app bug on Orderly's buggy build, the broken webServer address, and the green proof), then the same lab config run here, its report and the retry's trace of
// the wrong locator. Terminals: the Actions run's real log lines (ci-run.txt), and the local run with show-report.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';
import { ciRun, jobSteps, runSummary } from '../actions';

const ID = '38-08';
const L = 'course/lessons/38-08-lab-fix-four-red-runs-end-to-end';
const RUN = '49140603027';
let report: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  terminal(ID, 'ci', ciRun(L));
  const run = sh(`npx playwright test -c ${L}/lab.config.ts`);
  if (run.code === 0) throw new Error('the lab run passed:\n' + run.text);
  const folder = fs.existsSync(path.join(REPO, L, 'playwright-report')) ? `${L}/playwright-report` : 'playwright-report';
  report = await serve(`npx playwright show-report ${folder} --port ${await freePort(9323)}`);
  terminal(ID, 'lab', run.text, report.text());
});

test.afterAll(() => report?.stop());

test('38.8 four red runs, sorted and fixed', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 16, async () => {
    await runSummary(d, page, RUN, ['red-runs-1-2-and-4', 'red-run-3', 'green-proof']);
  });
  await d.beat('red-1-2', 12, async () => {
    await jobSteps(d, page, 'red-runs-1-2-and-4', 'Red runs 1, 2 and 4', 3);
  });
  await d.beat('red-3', 10, async () => {
    await jobSteps(d, page, 'red-run-3', 'Red run 3', 3);
  });
  await d.beat('green', 10, async () => {
    await jobSteps(d, page, 'green-proof', 'The fixes, green', 3);
  });
  await d.beat('report', 14, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Failed/ }), 2);
    await d.click(page.getByRole('link', { name: 'export the customers' }).first(), 2);
    const error = page.locator('.test-error-view').filter({ hasText: "getByRole('link'" }).first();
    await d.pointText(error, "getByRole('link'", 3);
  });
  await d.beat('trace', 16, async () => {
    await d.click(page.getByRole('tab', { name: /^Retry #1/ }), 2);
    await d.click(page.locator('a[href*="/trace/index.html"]').last(), 3);
    await page.getByRole('tree').waitFor();
    await d.click(page.getByRole('treeitem', { name: /^Click/ }).first(), 3);
    await d.click(page.getByRole('tab', { name: /^Log/ }), 3);
  });
  await d.beat('app-bug', 14, async () => {
    await page.goto(report.url);
    await d.pause(1);
    await d.click(page.getByRole('link', { name: 'two of a product cost twice its price' }).first(), 2);
    const error = page.locator('.test-error-view').filter({ hasText: 'Received: 450' }).first();
    await d.pointText(error, '450', 4);
  });
  await d.beat('docs', 10, async () => {
    await d.docs('https://playwright.dev/docs/trace-viewer', /^Tracing on CI/, 3);
  });
});
