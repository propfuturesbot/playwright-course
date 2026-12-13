// 41.4 History and trends: three runs in a row (the second with BREAK=1, so one test fails), each followed by
// generate, which appends that run to history.jsonl. Then the docs' history part, the Graphs view with the status
// dynamics over the three runs, and the history of the one test that changed state.
import { test } from '@playwright/test';
import { allureDocs, openReport } from '../allure-lib';
import { Director, sh, terminal } from '../lib';

const ID = '41-04';
const L = 'course/lessons/41-04-history-and-trends-and-their-limits';
const HISTORY = 'https://allurereport.org/docs/history-and-retries/';
const CONFIGURE = 'https://allurereport.org/docs/v3/configure/';
let report: Awaited<ReturnType<typeof openReport>>;

test.beforeAll(async () => {
  sh(`rm -rf ${L}/allure-results ${L}/allure-report ${L}/history.jsonl`);
  const out: string[] = [];
  for (const env of ['', 'BREAK=1 ', '']) {
    const run = sh(`cd ${L} && rm -rf allure-results && ${env}npx playwright test -c history.config.ts`);
    if ((run.code !== 0) !== !!env) throw new Error('unexpected result:\n' + run.text);
    const gen = sh(`cd ${L} && npx allure generate allure-results --clean`);
    if (gen.code !== 0) throw new Error('generate failed:\n' + gen.text);
    out.push(run.text, gen.text, sh(`wc -l ${L}/history.jsonl`).text);
  }
  report = await openReport(`${L}/allure-report`, 9330);
  terminal(ID, 'runs', ...out, report.text());
});

test.afterAll(() => report?.stop());

test('41.4 three runs, one history file', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 16, async () => {
    await allureDocs(page, d, HISTORY, /^Tests history/, 3);
    await allureDocs(page, d, HISTORY, /^Allure Report 3/, 3);
  });
  await d.beat('config', 14, async () => {
    await allureDocs(page, d, CONFIGURE, /^historyPath/, 3);
    await allureDocs(page, d, CONFIGURE, /^appendHistory/, 3);
  });
  await d.beat('trend', 16, async () => {
    await page.goto(report.url);
    await d.pause(1.5);
    await d.click(page.getByRole('button', { name: 'Report' }), 1);
    await d.click(page.getByText('Graphs', { exact: true }), 2.5);
    await d.point(page.getByText('Status dynamics'), 3);
  });
  await d.beat('history', 16, async () => {
    await d.click(page.getByRole('button', { name: 'Graphs' }), 1);
    await d.click(page.getByText('Report', { exact: true }).last(), 2);
    await d.click(page.getByText('dashboard.spec.ts').first(), 1.5);
    await d.click(page.getByText('open orders count').first(), 2);
    await d.click(page.getByRole('button', { name: /^History/ }), 4);
  });
});
