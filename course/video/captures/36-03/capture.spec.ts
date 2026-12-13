// 36.3 webServer on a real runner: the docs' web server page, then run 49126788377 of
// .github/workflows/lesson-36-3-webserver.yml: no "start the app" step in the job, and the test step's log (through
// gh: logs need a sign-in on the web page) with Orderly's start-up lines before the tests.
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal, stepRow } from '../github';

const ID = '36-03';
const L = 'course/lessons/36-03-starting-orderly-in-ci-with-webserver';
const RUN = '49126788377';

test.beforeAll(() => savedTerminal(ID, 'run', `${L}/ci-log.txt`));

test('36.3 Orderly started by webServer on GitHub', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-webserver', /^Configuring a web server/, 3);
    await d.scroll(400, 3);
  });

  await d.beat('summary', 10, async () => {
    await openRun(page, RUN);
    await d.point(page.getByText('Success', { exact: true }).first(), 2.5);
    await d.point(page.getByRole('link', { name: /^test/ }).last(), 2);
  });

  await d.beat('steps', 16, async () => {
    await d.click(page.getByRole('link', { name: /^test/ }).last(), 2);
    for (const s of ['Install dependencies', 'Install Orderly', 'Install Playwright Browsers', 'Run Playwright tests']) {
      await d.point(stepRow(page, s), 2);
    }
  });
});
