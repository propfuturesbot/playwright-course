// 41.1 Allure Report 2 and Allure Report 3: the two parts of one setup, for real. The run with the reporter
// (part one) leaves only result files; the Allure 3 tool (part two) generates and opens the report, which shows the
// lesson's checks: both packages, `allure --version` 3.x and the Node version.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { openReport } from '../allure-lib';
import { Director, REPO, sh, terminal } from '../lib';

const ID = '41-01';
const L = 'course/lessons/41-01-allure-report-2-and-allure-report-3';
let report: Awaited<ReturnType<typeof openReport>>;

test.beforeAll(async () => {
  sh(`rm -rf ${L}/allure-results ${L}/allure-report`);
  const run = sh(`npx playwright test -c ${L}/allure.config.ts`);
  if (run.code !== 0) throw new Error('the run failed:\n' + run.text);
  terminal(ID, 'run', run.text, sh(`ls ${L}/allure-results`).text);
  const gen = sh(`cd ${L} && npx allure generate allure-results`);
  if (gen.code !== 0) throw new Error('generate failed:\n' + gen.text);
  report = await openReport(`${L}/allure-report`, 9331);
  terminal(ID, 'report', gen.text, report.text());
});

test.afterAll(() => report?.stop());

test('41.1 reporter, then report tool', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('results', 14, async () => {
    // One raw result file, as the reporter wrote it: part one's whole output.
    const dir = path.join(REPO, L, 'allure-results');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('-result.json'));
    const pick = files
      .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
      .find((r) => r.name === 'the report tool is Allure 3, from npm');
    const esc = JSON.stringify(pick, null, 2).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    await page.setContent(
      `<html><body style="margin:0;padding:24px;background:#fff;font:14px/1.45 Menlo,Consolas,monospace">` +
        `<div style="font:600 18px system-ui;margin-bottom:12px">allure-results: ${files.length} result files, one shown</div>` +
        `<pre id="json" style="white-space:pre-wrap;margin:0">${esc}</pre></body></html>`,
    );
    await d.pause(2);
    const pre = page.locator('#json');
    await d.pointText(pre, '"name": "the report tool', 3);
    await d.pointText(pre, '"status": "passed"', 3);
  });
  await d.beat('report', 14, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('heading', { name: 'Orderly: which Allure?' }), 2);
    await d.point(page.getByRole('button', { name: /^Passed/ }).first(), 2);
    await d.click(page.getByText('which-allure.spec.ts').first(), 2);
  });
  await d.beat('test', 16, async () => {
    await d.click(page.getByText('the report tool is Allure 3, from npm').first(), 2.5);
    await d.point(page.getByText('Test body').first(), 2);
    await d.click(page.getByText('stdout').first(), 3);
  });
});
