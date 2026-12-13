// 36.6 The container job on a real runner: run 49126797689 of .github/workflows/lesson-36-6-container.yml, green
// inside mcr.microsoft.com/playwright:v1.66.0-noble as user 1001. Its workflow file, then the job's steps: the
// containers are started, and there is no browser install step. The terminal shows the same run through gh.
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal, stepRow } from '../github';

const ID = '36-06';
const L = 'course/lessons/36-06-container-jobs-the-pinned-playwright-image-and-why-not-to-cache-browsers';
const RUN = '49126797689';

test.beforeAll(() => savedTerminal(ID, 'run', `${L}/ci-log.txt`));

test('36.6 the pinned image on GitHub', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('workflow', 14, async () => {
    await openRun(page, `${RUN}/workflow`);
    await d.pointText(page.locator('body'), 'mcr.microsoft.com/playwright:v1.66.0-noble', 3);
    await d.pointText(page.locator('body'), '--user 1001', 3);
  });

  await d.beat('steps', 18, async () => {
    await openRun(page, RUN);
    await d.point(page.getByText('Success', { exact: true }).first(), 2);
    await d.click(page.getByRole('link', { name: /^Playwright Tests/ }).last(), 2);
    for (const s of ['Initialize containers', 'Install dependencies', 'Install Orderly', 'Run your tests']) {
      await d.point(stepRow(page, s), 2);
    }
  });

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/ci', /^Caching browsers/, 4);
  });
});
