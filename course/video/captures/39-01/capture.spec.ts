// 39.1 The Playwright image: the docs' recommended run flags, then the real run of run-in-docker.sh on a GitHub
// runner (lesson-39-1-docker-image.yml): the pinned image pulled, both tests green inside it, the report uploaded.
// Terminal: the run's real log lines (ci-run.txt).
import { test } from '@playwright/test';
import { Director, terminal } from '../lib';
import { artifacts, ciRun, jobSteps, runSummary } from '../actions';

const ID = '39-01';
const L = 'course/lessons/39-01-the-playwright-image-what-is-inside-the-recommended-flags-a-local-run';
const RUN = '49126776931';
const DOCS = 'https://playwright.dev/docs/docker';

test.beforeAll(() => terminal(ID, 'ci', ciRun(L)));

test('39.1 the tests inside the Playwright image', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 18, async () => {
    await d.docs(DOCS, /^Run the image/, 3);
    await d.docs(DOCS, /^Recommended Docker Configuration/, 2);
    await d.point(page.locator('article li').filter({ hasText: 'zombie processes' }).first(), 3);
    await d.point(page.locator('article li').filter({ hasText: 'run out of memory' }).first(), 3);
  });
  await d.beat('docs-alpine', 10, async () => {
    await d.docs(DOCS, /^Alpine/, 3);
  });
  await d.beat('run', 10, async () => {
    await runSummary(d, page, RUN, ['docker']);
  });
  await d.beat('job', 12, async () => {
    await jobSteps(d, page, 'docker', "Run the lesson's tests in the Playwright image", 4);
  });
  await d.beat('artifact', 10, async () => {
    await d.click(page.getByRole('link', { name: 'Summary' }).first(), 1);
    await artifacts(d, page, ['playwright-report-docker']);
  });
});
