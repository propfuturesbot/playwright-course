// 41.3 Steps, labels and attachments: the docs' runtime API parts, Orderly's order form, then the regenerated
// Allure test page: business steps, owner, tags, severity and the invoice PDF attached to its step; and the second
// test, where Playwright's own test.step, attach and a label in the title show up without the Allure API.
import { test } from '@playwright/test';
import { allureDocs, openReport } from '../allure-lib';
import { Director, sh, terminal } from '../lib';

const ID = '41-03';
const L = 'course/lessons/41-03-steps-labels-and-attachments';
const DOCS = 'https://allurereport.org/docs/playwright/';
let report: Awaited<ReturnType<typeof openReport>>;

test.beforeAll(async () => {
  sh(`rm -rf ${L}/allure-results ${L}/allure-report`);
  const run = sh(`npx playwright test -c ${L}/allure.config.ts`);
  if (run.code !== 0) throw new Error('the run failed:\n' + run.text);
  const gen = sh(`cd ${L} && npx allure generate allure-results`);
  if (gen.code !== 0) throw new Error('generate failed:\n' + gen.text);
  report = await openReport(`${L}/allure-report`, 9330);
  terminal(ID, 'run', run.text, gen.text, report.text());
});

test.afterAll(() => report?.stop());

test('41.3 steps, labels and attachments', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 16, async () => {
    await allureDocs(page, d, DOCS, /^Add Metadata/, 3);
    await allureDocs(page, d, DOCS, /^Divide a test into steps/, 3);
    await allureDocs(page, d, DOCS, /^Attach screenshots and other files/, 3);
  });
  await d.beat('form', 12, async () => {
    const login = await page.request.post('http://localhost:4100/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    if (!login.ok()) throw new Error(`sign-in: ${login.status()}`);
    await page.goto('http://localhost:4100/orders/new');
    await d.pause(1.5);
    await d.click(page.getByRole('combobox', { name: 'Customer' }), 0.5);
    await page.getByRole('combobox', { name: 'Customer' }).pressSequentially('Avery Abbot', { delay: 60 });
    await d.click(page.getByRole('option', { name: 'Avery Abbot' }), 1);
    await d.point(page.getByRole('combobox', { name: 'Product' }), 0.5);
    await page.getByRole('combobox', { name: 'Product' }).selectOption({ label: 'Notebook A5 ($4.50)' });
    await d.point(page.getByRole('button', { name: 'Place order' }), 2);
  });
  await d.beat('steps', 16, async () => {
    await page.goto(report.url);
    await d.pause(1.5);
    await d.click(page.getByText('create-order.spec.ts').first(), 1.5);
    await d.click(page.getByText('place an order').first(), 2.5);
    await d.point(page.getByText('Sign in as an admin'), 1.2);
    await d.point(page.getByText('Fill in the order form'), 1.2);
    await d.point(page.getByText('Place the order'), 1.2);
  });
  await d.beat('labels', 12, async () => {
    await d.point(page.getByText('Orders team').first(), 2.5);
    await d.point(page.getByText('smoke', { exact: true }).first(), 2);
    await d.point(page.getByText('critical', { exact: true }).first(), 2);
  });
  await d.beat('attachment', 12, async () => {
    await d.click(page.getByText('Download the invoice'), 2);
    await d.point(page.getByText('invoice-ORD-1041.pdf'), 3);
  });
  await d.beat('plain', 16, async () => {
    await d.click(page.getByRole('button', { name: 'playwright-course > create-order.spec.ts' }), 1.5);
    await d.click(page.getByText('orders list opens').first(), 2.5);
    await d.point(page.getByText('Orders_team').first(), 2.5);
    await d.point(page.getByText('Open the orders list'), 2);
    await d.point(page.getByText('orders page').first(), 2.5);
  });
});
