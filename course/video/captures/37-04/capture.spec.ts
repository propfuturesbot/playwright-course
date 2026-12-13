// 37.4 blob + merge-reports: the real Actions run of lesson-37-4-merge-reports.yml (run 49127016094: four shard jobs,
// one merge-reports job, the github reporter's notice and the artifacts), then the same merge on this machine: four
// shards with the blob reporter, each zip copied out like the upload step, merge-reports, show-report.
// The gh output was captured on the course machine (workers have no GitHub token) and is kept in the lesson folder.
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO, freePort, serve, sh, terminal } from '../lib';

const ID = '37-04';
const L = 'course/lessons/37-04-the-blob-reporter-and-merge-reports';
const RUN = 'https://github.com/propfuturesbot/playwright-course/actions/runs/49127016094';
let report: Awaited<ReturnType<typeof serve>>;

const clean = () => {
  for (const f of ['all-blob-reports', 'blob-report', 'playwright-report', 'test-results']) fs.rmSync(path.join(REPO, L, f), { recursive: true, force: true });
};

test.beforeAll(async () => {
  terminal(ID, 'ci', fs.readFileSync(path.join(REPO, L, 'ci-run.txt'), 'utf8'));
  clean();
  const parts = [sh(`cd ${L} && mkdir all-blob-reports`).text];
  for (const i of [1, 2, 3, 4]) {
    const r = sh(`cd ${L} && PLAYWRIGHT_BLOB_OUTPUT_DIR=blob-report npx playwright test -c blob.config.ts --shard=${i}/4 --reporter=blob && cp blob-report/*.zip all-blob-reports/ && ls all-blob-reports`);
    if (r.code !== 0) throw new Error(r.text);
    parts.push(r.text);
  }
  const merge = sh(`cd ${L} && npx playwright merge-reports -c merge.config.ts ./all-blob-reports`);
  if (merge.code !== 0) throw new Error(merge.text);
  report = await serve(`npx playwright show-report ${L}/playwright-report --port ${await freePort(9323)}`);
  terminal(ID, 'merge', ...parts, merge.text, report.text());
});

test.afterAll(() => {
  report?.stop();
  clean();
});

test('37.4 four blobs, one report', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 16, async () => {
    await page.goto(RUN);
    await d.pause(2);
    await d.point(page.getByText('Matrix: playwright-tests').first(), 2);
    await d.point(page.getByRole('link', { name: 'merge-reports' }).last(), 2.5);
  });

  await d.beat('summary', 16, async () => {
    const notice = page.getByText('10 passed').first();
    await notice.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await d.pause(1.5);
    await d.point(notice, 3);
    const artifacts = page.getByRole('heading', { name: /^Artifacts/ }).first();
    await artifacts.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    await d.pause(1.5);
    await d.point(page.getByText('blob-report-1').first(), 2);
    await d.point(page.getByText('html-report--attempt-1').first(), 3);
  });

  await d.beat('report', 16, async () => {
    await page.goto(report.url);
    await d.pause(2);
    await d.point(page.getByRole('link', { name: /^All/ }).first(), 2);
    await d.point(page.getByText('customers-table.spec.ts').first(), 2);
    await d.point(page.getByText('dashboard.spec.ts').first(), 2);
    await d.point(page.getByText('tasks.spec.ts').first(), 2);
  });
});
