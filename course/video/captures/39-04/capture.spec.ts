// 39.4 Deployment-triggered runs: the docs' "On deployment" example, then a real GitHub Actions run of the lesson's
// workflow started by hand (lesson-39-4-preview.yml). Orderly has no hosted preview, so the job starts a second
// Orderly on port 4177 as the deployed copy and passes its address in PLAYWRIGHT_TEST_BASE_URL; the @smoke tests
// run against it with no webServer. Terminal: the run's real log lines (ci-run.txt).
import { test } from '@playwright/test';
import { Director, terminal } from '../lib';
import { artifacts, ciRun, jobSteps, runSummary } from '../actions';

const ID = '39-04';
const L = 'course/lessons/39-04-deployment-triggered-runs-against-a-preview-url';
const RUN = '49126783438';

test.beforeAll(() => terminal(ID, 'ci', ciRun(L)));

test('39.4 the smoke set against a preview address', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 16, async () => {
    await d.docs('https://playwright.dev/docs/ci', /^On deployment/, 3);
    await d.pointText(page.locator('article'), 'deployment_status', 2.5);
    await d.pointText(page.locator('article'), 'target_url', 3);
  });
  await d.beat('run', 10, async () => {
    await runSummary(d, page, RUN, ['test']);
  });
  await d.beat('job', 14, async () => {
    await jobSteps(d, page, 'test', 'Start a deployed copy on port 4177', 3);
    await d.point(page.getByText('Run the smoke set against the preview').first(), 3);
  });
  await d.beat('artifact', 8, async () => {
    await d.click(page.getByRole('link', { name: 'Summary' }).first(), 1);
    await artifacts(d, page, ['playwright-report']);
  });
});
