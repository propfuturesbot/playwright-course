// 40.3 JUnit and JSON: one run writes both files; the real junit.xml and results.json opened in the browser, and
// the slowest-tests script printing in the terminal.
import { test } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Director, REPO, sh, terminal } from '../lib';

const ID = '40-03';
const D = 'course/lessons/40-03-junit-and-json-output-for-other-tools';

test.beforeAll(async () => {
  terminal(ID, 'run', sh(`REPORTER_DEMO=1 npx playwright test -c ${D}/tools.config.ts`).text, sh(`ls ${D}/test-results`).text);
  terminal(ID, 'slowest', sh(`cd ${D} && node slowest.ts`).text);
});

test('40.3 junit.xml and results.json', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();
  // The browser's own page zoom (Ctrl +), so the file's text is readable in a 1280x720 recording.
  const bigger = () => page.evaluate(() => void (document.documentElement.style.zoom = '1.5'));
  const file = (f: string) => pathToFileURL(path.join(REPO, D, 'test-results', f)).href;

  await d.beat('docs-junit', 14, async () => {
    await d.docs('https://playwright.dev/docs/test-reporters', /^JUnit reporter/, 4);
  });
  await d.beat('xml', 20, async () => {
    await page.goto(file('junit.xml'));
    await bigger();
    await d.pause(2);
    await d.pointText(page.locator('body'), '[chromium] dashboard shows 60 customers', 3);
    await d.pointText(page.locator('body'), '[chromium] open orders count', 3);
    await d.pointText(page.locator('body'), 'Retry #1', 3);
  });
  await d.beat('xml-hidpi', 10, async () => {
    await d.pointText(page.locator('body'), '[chromium-hidpi] dashboard shows 60 customers', 3);
  });
  await d.beat('json', 14, async () => {
    await page.goto(file('results.json'));
    await bigger();
    await d.pause(2);
    await d.pointText(page.locator('body'), '"projectName"', 3);
    await d.pointText(page.locator('body'), '"duration"', 3);
  });
});
