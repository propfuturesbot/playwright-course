// 6.5 The HTML report and reading a failure message: the real report of a real failing run.
// The run is the lesson's deliberate failure (notes.md): 60 -> 61 in customers-page.spec.ts, made for this run only
// and put back afterwards, so the report points at the lesson's own file and line.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '06-05';
const SPEC = path.join(REPO, 'course/lessons/06-05-the-html-report-and-reading-a-failure-message/customers-page.spec.ts');
const OLD = "'Showing 1 to 10 of 60 customers',";
const NEW = "'Showing 1 to 10 of 61 customers',";

let report: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  const original = fs.readFileSync(SPEC, 'utf8');
  if (original.split(OLD).length !== 2) throw new Error(`${SPEC} no longer has ${OLD} exactly once`);
  let run;
  try {
    fs.writeFileSync(SPEC, original.replace(OLD, NEW));
    // The lesson folder, not the bare file name: 33.6 has a customers-page.spec.ts too.
    run = sh('npx playwright test course/lessons/06-05-the-html-report-and-reading-a-failure-message');
  } finally {
    fs.writeFileSync(SPEC, original);
  }
  if (run.code === 0) throw new Error('the deliberate failure passed:\n' + run.text);
  const port = await freePort(9323);
  report = await serve(`npx playwright show-report${port === 9323 ? '' : ` --port ${port}`}`);
  terminal(ID, 'report', run.text, report.text());
});

test.afterAll(() => report?.stop());

test('6.5 the HTML report of a failed run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('blank', 16, async () => {
    await page.goto('about:blank');
  });

  await d.beat('list', 10, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Failed/ }), 2);
    await d.point(page.getByRole('link', { name: 'the customers page lists ten of sixty' }), 2.5);
  });

  await d.beat('filters', 9, async () => {
    await d.click(page.getByRole('link', { name: /^Passed/ }), 2);
    await d.click(page.getByRole('link', { name: /^Failed/ }), 2);
    await d.click(page.getByRole('link', { name: /^All/ }), 1.5);
  });

  await d.beat('open', 8, async () => {
    await d.click(page.getByRole('link', { name: 'the customers page lists ten of sixty' }), 2.5);
  });

  const error = page.locator('.test-error-view').first();
  await d.beat('error', 14, async () => {
    await d.point(error.getByText('toHaveText(expected) failed'), 2.5);
    await d.point(error.getByText('Locator:'), 2);
    await d.point(error.getByText('Expected:'), 2);
    await d.point(error.getByText('Received:'), 2);
    await d.point(error.getByText('Timeout:'), 2);
  });

  await d.beat('where', 12, async () => {
    await d.point(error.getByText('Call log:'), 2);
    await d.point(error.getByText('> 15 |'), 2.5);
    await d.point(error.getByText(/at .*customers-page\.spec\.ts:15:25/), 2.5);
  });

  await d.beat('steps', 12, async () => {
    const steps = page.getByRole('button', { name: 'Test Steps' });
    await d.point(steps, 1);
    await d.scroll(320, 1.5);
    await d.click(page.getByRole('treeitem', { name: /Expect "toHaveText"/ }), 3);
  });
});
