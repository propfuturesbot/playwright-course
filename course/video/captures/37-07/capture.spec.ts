// 37.7 Pages: the real Actions run of lesson-37-7-pages.yml (run 49127021529). The four shards and the merge pass;
// configure-pages stops with "Get Pages site failed" because this repository's Pages source is not set to GitHub
// Actions, so deploy has nothing to publish. Then GitHub's own docs page for that setting and the deploy job.
// Public pages, no sign-in. The gh output was captured on the course machine and is kept in the lesson folder.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, terminal } from '../lib';

const ID = '37-07';
const L = 'course/lessons/37-07-publishing-the-merged-report-to-github-pages';
const RUN = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49127021529';
const DOCS = 'https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages';

test.beforeAll(() => {
  terminal(ID, 'ci', fs.readFileSync(path.join(REPO, L, 'ci-run.txt'), 'utf8'));
});

test('37.7 the Pages run and where it stopped', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 16, async () => {
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('Matrix: playwright-tests').first(), 2);
    await d.point(page.getByRole('link', { name: 'merge-reports' }).last(), 2);
    await d.point(page.getByRole('link', { name: 'deploy' }).last(), 2);
  });

  await d.beat('error', 16, async () => {
    const err = page.getByText('Get Pages site failed').first();
    await err.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await d.pause(1.5);
    await d.point(err, 5);
  });

  await d.beat('docs', 16, async () => {
    await page.goto(DOCS);
    await page.waitForLoadState('networkidle').catch(() => {});
    await d.pause(2);
    await d.pointText(page.locator('main'), 'GitHub Pages is available in public repositories', 3);
    await d.pointText(page.locator('main'), 'you must first enable them for your current repository', 4);
  });
});
