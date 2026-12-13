// 38.7 Visual baselines in CI via Docker: the docs on platform-named snapshots, then the real run of the lesson's
// container job (lesson-38-7-visual.yml, the same steps as visual.yml) on the public Actions page: the pinned image
// pulled, the visual test green against the Linux baseline. Terminal: the run's real log lines (ci-run.txt).
import { test } from '@playwright/test';
import { Director, terminal } from '../lib';
import { artifacts, ciRun, jobSteps, runSummary } from '../actions';

const ID = '38-07';
const L = 'course/lessons/38-07-visual-baselines-in-ci-via-docker';
const RUN = '49126774851';

test.beforeAll(() => terminal(ID, 'ci', ciRun(L)));

test('38.7 the container job on GitHub Actions', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 14, async () => {
    await d.docs('https://playwright.dev/docs/test-snapshots', /^Generating screenshots/, 3);
    await d.pointText(page.locator('article'), 'chromium-darwin', 3);
  });
  await d.beat('run', 12, async () => {
    await runSummary(d, page, RUN, ['visual']);
  });
  await d.beat('job', 14, async () => {
    await jobSteps(d, page, 'visual', 'Initialize containers', 3);
    await d.point(page.getByText('Run the visual tests').first(), 3);
  });
  await d.beat('artifact', 10, async () => {
    await d.click(page.getByRole('link', { name: 'Summary' }).first(), 1);
    await artifacts(d, page, ['playwright-report']);
  });
});
