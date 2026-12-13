// 37.7 Pages: the real Actions run of lesson-37-7-pages.yml (run 49140994963), after the repository's Pages source
// was set to GitHub Actions. The four shards, merge-reports and deploy all pass, and the deploy job's environment
// URL is the published report. Then that live page itself (the merged HTML report on github.io), and GitHub's docs
// page for the one-time Pages setting. Public pages, no sign-in. The gh output was captured on the course machine
// and is kept in the lesson folder (ci-run.txt).
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, terminal } from '../lib';

const ID = '37-07';
const L = 'course/lessons/37-07-publishing-the-merged-report-to-github-pages';
const RUN = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49140994963';
const SITE = 'https://propfuturesbot.github.io/playwright-course/';
const DOCS = 'https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages';

test.beforeAll(() => {
  terminal(ID, 'ci', fs.readFileSync(path.join(REPO, L, 'ci-run.txt'), 'utf8'));
});

test('37.7 the Pages run and the published report', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 16, async () => {
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('Matrix: playwright-tests').first(), 2);
    await d.point(page.getByText('4 jobs completed').first(), 2);
    await d.point(page.getByRole('link', { name: 'merge-reports' }).first(), 2);
    await d.point(page.getByRole('link', { name: 'deploy' }).first(), 2);
  });

  await d.beat('link', 12, async () => {
    const link = page.getByRole('link', { name: SITE }).first();
    await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await d.pause(1.5);
    await d.point(link, 4);
  });

  await d.beat('live', 18, async () => {
    await page.goto(SITE);
    await page.getByRole('link', { name: /^Passed/ }).first().waitFor();
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^All/ }).first(), 2);
    await d.point(page.getByRole('link', { name: /^Passed/ }).first(), 2);
    await d.click(page.getByRole('link', { name: /^Passed/ }).first(), 3);
  });

  await d.beat('docs', 14, async () => {
    await page.goto(DOCS);
    await page.waitForLoadState('networkidle').catch(() => {});
    await d.pause(2);
    await d.pointText(page.locator('main'), 'you must first enable them for your current repository', 4);
  });
});
