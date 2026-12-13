// 41.2 Setting up allure-playwright: the docs' setup part, the run that leaves only raw results, the Allure 3 tool's
// generate, then open and the report: the overview and one test page.
import { test } from '@playwright/test';
import { allureDocs, openReport } from '../allure-lib';
import { Director, sh, terminal } from '../lib';

const ID = '41-02';
const L = 'course/lessons/41-02-setting-up-allure-playwright';
const DOCS = 'https://allurereport.org/docs/playwright/';
let report: Awaited<ReturnType<typeof openReport>>;

test.beforeAll(async () => {
  sh(`rm -rf ${L}/allure-results ${L}/allure-report`);
  const run = sh(`npx playwright test -c ${L}/allure.config.ts`);
  if (run.code !== 0) throw new Error('the run failed:\n' + run.text);
  terminal(ID, 'run', run.text, sh(`ls ${L}/allure-results`).text);
  const gen = sh(`cd ${L} && npx allure generate allure-results`);
  if (gen.code !== 0) throw new Error('generate failed:\n' + gen.text);
  report = await openReport(`${L}/allure-report`, 9330);
  terminal(ID, 'report', gen.text, report.text());
});

test.afterAll(() => report?.stop());

test('41.2 results, generate, open', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 14, async () => {
    await allureDocs(page, d, DOCS, /^Setting up/, 2.5);
    await allureDocs(page, d, DOCS, /^1\. Prepare your project/, 3);
  });
  await d.beat('generate', 12, async () => {
    await allureDocs(page, d, DOCS, /^3\. Generate a report/, 4);
  });
  await d.beat('report', 14, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('heading', { name: 'Orderly' }), 2);
    await d.point(page.getByRole('button', { name: /^Passed/ }).first(), 2);
    await d.click(page.getByText('orderly.spec.ts').first(), 2);
  });
  await d.beat('test', 14, async () => {
    await d.click(page.getByText('customers can be searched').first(), 2.5);
    await d.point(page.getByText('Test body').first(), 2.5);
    await d.point(page.getByRole('button', { name: /^Labels/ }), 3);
  });
});
