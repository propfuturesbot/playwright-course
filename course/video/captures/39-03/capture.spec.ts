// 39.3 Azure Pipelines as the docs show it. No Azure DevOps organisation exists for the course: the docs' section on
// uploading the report, then a real GitHub Actions run of the same steps (lesson-39-3-azure-steps.yml): Node 22,
// npm ci, Chromium, the tests with CI set, and the two files the publish tasks take, here as artifacts: the JUnit
// file and the HTML report. Terminal: the run's real log lines (ci-run.txt).
import { test } from '@playwright/test';
import { Director, terminal } from '../lib';
import { artifacts, ciRun, jobSteps, runSummary } from '../actions';

const ID = '39-03';
const L = 'course/lessons/39-03-azure-pipelines-as-the-docs-show-it';
const RUN = '49126781348';
const DOCS = 'https://playwright.dev/docs/ci';

test.beforeAll(() => terminal(ID, 'ci', ciRun(L)));

test('39.3 the Azure Pipelines steps', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 12, async () => {
    await d.docs(DOCS, /^Azure Pipelines/, 3);
  });
  await d.beat('docs-upload', 14, async () => {
    await d.docs(DOCS, /^Uploading playwright-report folder/, 3);
    await d.pointText(page.locator('article'), 'PublishTestResults@2', 3);
  });
  await d.beat('run', 10, async () => {
    await runSummary(d, page, RUN, ['azure-steps']);
  });
  await d.beat('job', 12, async () => {
    await jobSteps(d, page, 'azure-steps', 'Run Playwright tests', 4);
  });
  await d.beat('artifacts', 12, async () => {
    await d.click(page.getByRole('link', { name: 'Summary' }).first(), 1);
    await artifacts(d, page, ['e2e-junit-results', 'playwright-report']);
  });
});
