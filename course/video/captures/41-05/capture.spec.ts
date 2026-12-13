// 41.5 Publishing Allure from GitHub Actions: the docs' GitHub Pages recipe, the three real runs of the lesson
// workflow (the first finds no gh-pages branch, later ones restore history.jsonl from it), the gh-pages branch on
// GitHub, and the published report itself. The course repository's Pages site is published by GitHub Actions
// (37.7), not from the gh-pages branch, so the report is served locally from that branch: the files Pages would serve.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { allureDocs, openReport } from '../allure-lib';
import { Director, REPO, sh, terminal } from '../lib';

const ID = '41-05';
const L = 'course/lessons/41-05-publishing-allure-to-github-pages-from-actions';
const GUIDE = 'https://allurereport.org/docs/guides/github-pages/';
const ACTION = 'https://github.com/allure-framework/allure-action';
const REPO_URL = 'https://github.com/propfuturesbot/playwright-course';
const RUN = `${REPO_URL}/actions/runs/49127609320/job/151123178299`;
const SITE = '/tmp/allure-gh-pages';
let report: Awaited<ReturnType<typeof openReport>>;

test.beforeAll(async () => {
  const ci = (f: string) => fs.readFileSync(path.join(REPO, L, f), 'utf8');
  terminal(ID, 'ci', ci('ci-run.txt'), ci('ci-log.txt'));
  sh(`rm -rf ${SITE}`);
  const fetch = sh('git fetch origin gh-pages');
  if (fetch.code !== 0) throw new Error(fetch.text);
  const lines = sh('git show origin/gh-pages:history.jsonl | wc -l');
  const unpack = sh(`mkdir -p ${SITE} && git archive origin/gh-pages | tar -x -C ${SITE}`);
  report = await openReport(SITE, 9330);
  terminal(ID, 'pages', fetch.text, lines.text, unpack.text, report.text());
});

test.afterAll(() => report?.stop());

test('41.5 history carried through gh-pages', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 18, async () => {
    await allureDocs(page, d, GUIDE, /^1\. Add actions for building/, 3);
    await allureDocs(page, d, GUIDE, /^Load test report history/, 3);
    await allureDocs(page, d, GUIDE, /^2\. Enable write access/, 3);
  });
  await d.beat('runs', 16, async () => {
    await page.goto(`${REPO_URL}/actions/workflows/lesson-41-5-allure-pages.yml`);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /Lesson 41\.5/ }).first(), 3);
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('Restore the history file from gh-pages').first(), 2.5);
    await d.point(page.getByText('Publish to the gh-pages branch').first(), 2.5);
  });
  await d.beat('branch', 12, async () => {
    await page.goto(`${REPO_URL}/tree/gh-pages`);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: 'history.jsonl, (File)' }).first(), 3);
    await d.point(page.getByRole('link', { name: 'index.html, (File)' }).first(), 2);
  });
  await d.beat('report', 16, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.click(page.getByRole('button', { name: 'Report' }), 1);
    await d.click(page.getByText('Graphs', { exact: true }), 2.5);
    await d.point(page.getByText('Status dynamics'), 4);
  });
  await d.beat('action', 12, async () => {
    await page.goto(ACTION);
    await d.pause(2);
    const h = page.getByRole('heading', { name: 'Allure Action', exact: true });
    await h.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await d.point(h, 4);
  });
});
