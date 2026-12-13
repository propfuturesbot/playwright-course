// 41.6 Environment, categories, and Allure versus the HTML report: one run (REPORTER_DEMO=1, one failure on
// purpose) writes both reports. Allure: the variables (app version from Orderly's version endpoint), the run's
// metadata from environmentInfo, and the failure grouped under its category. Then the same failure in Playwright's
// HTML report, with its trace one click away, and the reporters docs.
import { test } from '@playwright/test';
import { allureDocs, openReport } from '../allure-lib';
import { Director, freePort, serve, sh, terminal } from '../lib';

const ID = '41-06';
const L = 'course/lessons/41-06-environment-categories-and-allure-versus-the-html-report';
const ALLURE_DOCS = 'https://allurereport.org/docs/playwright/';
const CONFIGURE = 'https://allurereport.org/docs/v3/configure/';
const PW_DOCS = 'https://playwright.dev/docs/test-reporters';
let allure: Awaited<ReturnType<typeof openReport>>;
let html: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  sh(`rm -rf ${L}/allure-results ${L}/allure-report ${L}/playwright-report`);
  const run = sh(`REPORTER_DEMO=1 npx playwright test -c ${L}/both.config.ts`);
  if (run.code === 0) throw new Error('the demo failure did not fail:\n' + run.text);
  const gen = sh(`cd ${L} && npx allure generate allure-results`);
  if (gen.code !== 0) throw new Error('generate failed:\n' + gen.text);
  allure = await openReport(`${L}/allure-report`, 9330);
  terminal(ID, 'run', run.text, gen.text, allure.text());
  html = await serve(`npx playwright show-report ${L}/playwright-report --port ${await freePort(9323)}`);
  terminal(ID, 'html', html.text());
});

test.afterAll(() => {
  allure?.stop();
  html?.stop();
});

test('41.6 the same failure in both reports', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 14, async () => {
    await allureDocs(page, d, ALLURE_DOCS, /^Environment information/, 3);
    await allureDocs(page, d, CONFIGURE, /^4\. Categories/, 3);
  });
  await d.beat('environment', 14, async () => {
    await page.goto(allure.url);
    await d.pause(2);
    await d.point(page.getByText('App version').first(), 2.5);
    await d.point(page.getByText('base_url').first(), 2);
    await d.point(page.getByText('node_version').first(), 2);
  });
  await d.beat('category', 18, async () => {
    await d.click(page.getByRole('button', { name: /^Categories \d/ }), 2);
    await d.click(page.getByText('Wrong number on screen'), 2);
    await d.click(page.getByText('open orders count').first(), 3);
    await d.pointText(page.locator('body'), 'Expected substring', 3);
  });
  await d.beat('html', 18, async () => {
    await page.goto(html.url);
    await d.pause(2);
    await d.click(page.getByRole('link', { name: 'open orders count' }).first(), 2.5);
    await d.pointText(page.locator('.test-error-view').first(), 'Expected substring', 2.5);
    await d.point(page.locator('a[href*="/trace/index.html"]').last(), 2.5);
  });
  await d.beat('trace', 12, async () => {
    await d.click(page.locator('a[href*="/trace/index.html"]').last(), 3);
    await page.getByRole('tree').waitFor();
    await d.click(page.getByRole('treeitem', { name: /^Expect "toContainText"/ }).first(), 3);
  });
  await d.beat('pw-docs', 10, async () => {
    await page.goto(PW_DOCS);
    await page.waitForLoadState('networkidle').catch(() => {});
    const h = page.locator('article').getByRole('heading', { name: /^HTML reporter/ }).first();
    await h.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await d.point(h, 3);
  });
});
