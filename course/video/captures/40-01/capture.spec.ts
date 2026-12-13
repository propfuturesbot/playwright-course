// 40.1 The built-in reporters: the same Orderly run printed by list, line, dot and failures (real terminals, with
// the docs section of each reporter in the browser), then html and the real report it wrote.
import { test } from '@playwright/test';
import { Director, freePort, serve, sh, terminal } from '../lib';

const ID = '40-01';
const C = 'course/lessons/40-01-the-built-in-reporters-and-when-to-use-each/reporters.config.ts';
const DOCS = 'https://playwright.dev/docs/test-reporters';
let report: Awaited<ReturnType<typeof serve>>;

test.beforeAll(async () => {
  for (const r of ['list', 'line', 'dot', 'failures']) {
    terminal(ID, r, sh(`REPORTER_DEMO=1 npx playwright test -c ${C} --reporter=${r}`).text);
  }
  // html opens the report by itself after a failure; the lesson notes set PLAYWRIGHT_HTML_OPEN=never for this run.
  const html = sh(`REPORTER_DEMO=1 PLAYWRIGHT_HTML_OPEN=never npx playwright test -c ${C} --reporter=html`);
  const port = await freePort(9323);
  // --reporter=html on the command line writes playwright-report/ in the working directory (the repo root).
  report = await serve(`npx playwright show-report${port === 9323 ? '' : ` --port ${port}`}`);
  terminal(ID, 'html', html.text, report.text());
});

test.afterAll(() => report?.stop());

test('40.1 five reporters, one run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs-list', 16, async () => {
    await d.docs(DOCS, /^Built-in reporters/, 3);
    await d.docs(DOCS, /^List reporter/, 3);
  });
  await d.beat('docs-line', 12, async () => {
    await d.docs(DOCS, /^Line reporter/, 3);
  });
  await d.beat('docs-dot', 14, async () => {
    await d.docs(DOCS, /^Dot reporter/, 3);
  });
  await d.beat('docs-failures', 12, async () => {
    await d.docs(DOCS, /^Failures reporter/, 3);
  });
  await d.beat('docs-html', 10, async () => {
    await d.docs(DOCS, /^HTML reporter/, 3);
  });
  await d.beat('report', 12, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^Failed/ }), 2);
    await d.point(page.getByRole('link', { name: /^Flaky/ }), 2);
  });
  await d.beat('report-test', 12, async () => {
    await d.click(page.getByRole('link', { name: 'open orders count' }).first(), 2.5);
    const error = page.locator('.test-error-view').first();
    await d.pointText(error, 'Expected substring', 2.5);
  });
});
