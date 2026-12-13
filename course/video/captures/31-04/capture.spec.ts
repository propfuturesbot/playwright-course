// 31.4 Opening a trace three ways, all real: the HTML report's trace icon, `npx playwright show-trace`, and the
// file loaded into https://trace.playwright.dev (which opens it in the browser; it says it sends it nowhere).
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '31-04';
let report: Awaited<ReturnType<typeof serve>>;
let viewer: Awaited<ReturnType<typeof serve>>;
let zip = '';

test.beforeAll(async () => {
  const run = sh('npx playwright test course/lessons/31-04-opening-a-trace-the-report-show-trace-trace-playwright-dev --project=chromium');
  if (run.code !== 0 || !/1 flaky/.test(run.text)) throw new Error('expected "1 flaky":\n' + run.text);
  const dir = fs
    .readdirSync(path.join(REPO, 'test-results'))
    .find((d) => d.includes('31-04-openi') && fs.existsSync(path.join(REPO, 'test-results', d, 'trace.zip')));
  if (!dir) throw new Error('the failed attempt kept no trace.zip: ' + fs.readdirSync(path.join(REPO, 'test-results')).join(', ') + '\n' + run.text);
  zip = `test-results/${dir}/trace.zip`;
  const rp = await freePort(9323);
  report = await serve(`npx playwright show-report${rp === 9323 ? '' : ` --port ${rp}`}`);
  terminal(ID, 'report', run.text, report.text());
  viewer = await serve(`npx playwright show-trace --port ${await freePort(9322)} ${zip}`);
  terminal(ID, 'trace', viewer.text());
});

test.afterAll(() => {
  report?.stop();
  viewer?.stop();
});

test('31.4 three ways to open a trace', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  const tab = (name: string | RegExp) => page.getByRole('tab', { name, exact: true });

  await d.beat('blank', 14, async () => {
    await page.goto('about:blank');
  });

  // 1. The HTML report.
  await d.beat('report', 10, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Flaky/ }), 2);
    await d.point(page.getByRole('link', { name: 'View Trace' }), 2.5);
  });

  await d.beat('test-page', 12, async () => {
    await d.click(page.getByRole('link', { name: 'the customers table loads' }), 2);
    await d.point(page.getByRole('tab', { name: /^Run/ }), 1.5);
    await d.point(page.getByRole('tab', { name: /^Retry #1/ }), 2);
    await d.point(page.getByRole('button', { name: 'Traces' }), 1);
    await d.scroll(400, 1.5);
  });

  await d.beat('report-trace', 14, async () => {
    // The trace icon in the Traces section (the last link to the viewer on the page).
    await d.click(page.locator('a[href*="/trace/index.html"]').last(), 3);
    await page.getByRole('tree').waitFor();
    await d.click(page.getByRole('treeitem', { name: /^Expect "toBeVisible"/ }), 2);
    await d.click(tab(/^Errors/), 3);
  });

  // 2. show-trace on the zip (a new terminal pane in the walk).
  await d.beat('show-trace', 12, async () => {
    await page.goto(viewer.url);
    await page.getByRole('tree').waitFor();
    await d.pause(2);
    await d.point(page.getByText(/the customers table loads/).first(), 2);
    await d.click(page.getByRole('treeitem', { name: /^Expect "toBeVisible"/ }), 2.5);
  });

  // 3. trace.playwright.dev: the same zip, chosen with its "Select file" button.
  await d.beat('tpd', 12, async () => {
    await page.goto('https://trace.playwright.dev/');
    await d.pause(2);
    await d.point(page.getByText(/does not send your trace anywhere/), 3);
    const chooser = page.waitForEvent('filechooser');
    await d.click(page.getByRole('button', { name: 'Select file' }), 0);
    await (await chooser).setFiles(path.join(REPO, zip));
    await page.getByRole('tree').waitFor();
    await d.pause(2.5);
  });

  // Why traces are sensitive: the sign-in request and its body are inside.
  await d.beat('sensitive', 14, async () => {
    await d.click(tab(/^Network/), 2);
    await d.click(page.getByRole('listbox', { name: 'Network requests' }).getByRole('option', { name: /login POST 200/ }), 2);
    await d.click(page.getByText('Payload', { exact: true }), 4);
  });
});
