// 38.2 Reading a CI trace, the local parts: the red slow-dashboard run with the course's CI settings, its report,
// the trace (action list, Before/After, Network with the sales report still pending), show-trace on the zip and the
// same zip on trace.playwright.dev. (The GitHub Actions run page and the artifact download are not shown.)
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '38-02';
const L = 'course/lessons/38-02-downloading-and-reading-a-ci-trace';
let report: Awaited<ReturnType<typeof serve>>;
let viewer: Awaited<ReturnType<typeof serve>>;
let zip = '';

const findZip = (dir: string): string | undefined => {
  if (!fs.existsSync(path.join(REPO, dir))) return;
  for (const e of fs.readdirSync(path.join(REPO, dir))) if (e.includes('sales-report') && e.endsWith('retry1') && fs.existsSync(path.join(REPO, dir, e, 'trace.zip'))) return `${dir}/${e}/trace.zip`;
};

test.beforeAll(async () => {
  const run = sh(`npx playwright test -c ${L}/ci-trace.config.ts`);
  if (run.code === 0) throw new Error('the red run passed:\n' + run.text);
  zip = findZip(`${L}/test-results`) ?? findZip('test-results') ?? '';
  if (!zip) throw new Error('no retry1 trace.zip:\n' + run.text);
  const folder = fs.existsSync(path.join(REPO, L, 'playwright-report')) ? `${L}/playwright-report` : 'playwright-report';
  report = await serve(`npx playwright show-report ${folder} --port ${await freePort(9323)}`);
  terminal(ID, 'report', run.text, report.text());
  viewer = await serve(`npx playwright show-trace --port ${await freePort(9322)} ${zip}`);
  terminal(ID, 'trace', viewer.text());
});

test.afterAll(() => {
  report?.stop();
  viewer?.stop();
});

test('38.2 the red run, its report and its trace', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const tab = (name: string | RegExp) => page.getByRole('tab', { name, exact: true });
  const action = (name: RegExp) => page.getByRole('treeitem', { name }).first();

  await d.beat('report', 14, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Failed/ }), 2);
    await d.click(page.getByRole('link', { name: 'the sales report is ready' }).first(), 2);
    await d.click(page.getByRole('tab', { name: /^Retry #1/ }), 2);
  });

  await d.beat('report-trace', 14, async () => {
    await d.click(page.locator('a[href*="/trace/index.html"]').last(), 3);
    await page.getByRole('tree').waitFor();
    await d.click(action(/^Navigate/), 2.5);
    await d.click(action(/^Expect "toBe"/), 3);
  });

  await d.beat('snapshots', 14, async () => {
    await d.click(tab('Before'), 3);
    await d.click(tab('After'), 3);
    await d.click(tab(/^Errors/), 3);
  });

  await d.beat('network', 16, async () => {
    await d.click(tab(/^Network/), 2);
    const sales = page.getByRole('listbox', { name: 'Network requests' }).getByRole('option', { name: /sales/ }).first();
    await d.point(sales, 3);
    await d.click(sales, 4);
  });

  await d.beat('show-trace', 12, async () => {
    await page.goto(viewer.url);
    await page.getByRole('tree').waitFor();
    await d.pause(2);
    await d.click(action(/^Expect "toBe"/), 3);
  });

  await d.beat('tpd', 14, async () => {
    await page.goto('https://trace.playwright.dev/');
    await d.pause(2);
    await d.point(page.getByText(/does not send your trace anywhere/), 2.5);
    const chooser = page.waitForEvent('filechooser');
    await d.click(page.getByRole('button', { name: 'Select file' }), 0);
    await (await chooser).setFiles(path.join(REPO, zip));
    await page.getByRole('tree').waitFor();
    await d.click(action(/^Expect "toBe"/), 3);
  });
});
