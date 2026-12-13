// 39.2 Jenkins and GitLab CI as the docs show them. No Jenkins or GitLab server exists for the course: the docs'
// two sections, then a real GitHub Actions run (lesson-39-2-jenkins-gitlab-steps.yml) of the same steps in the same
// image: the Jenkinsfile's three commands, and the GitLab script twice with CI_NODE_INDEX 1 and 2 of 2.
// Terminal: the run's real log lines (ci-run.txt).
import { test } from '@playwright/test';
import { Director, terminal } from '../lib';
import { ciRun, jobSteps, runSummary } from '../actions';

const ID = '39-02';
const L = 'course/lessons/39-02-jenkins-and-gitlab-ci-as-the-docs-show-them';
const RUN = '49126779172';
const DOCS = 'https://playwright.dev/docs/ci';

test.beforeAll(() => terminal(ID, 'ci', ciRun(L)));

test('39.2 the Jenkins and GitLab steps', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs-jenkins', 12, async () => {
    await d.docs(DOCS, /^Jenkins/, 4);
  });
  await d.beat('docs-gitlab', 14, async () => {
    await d.docs(DOCS, /^GitLab CI/, 3);
    await d.docs(DOCS, /^Sharding\W*(Direct link|$)/, 3);
  });
  await d.beat('run', 12, async () => {
    await runSummary(d, page, RUN, ['jenkins-steps']);
    await d.point(page.locator('main').getByText('Matrix: gitlab-tests').first(), 2);
  });
  await d.beat('jenkins', 12, async () => {
    await jobSteps(d, page, 'jenkins-steps', 'Run npx playwright test $LESSON', 4);
  });
  await d.beat('gitlab', 14, async () => {
    await jobSteps(d, page, 'gitlab-tests (1)', /--shard=/, 3);
    await jobSteps(d, page, 'gitlab-tests (2)', /--shard=/, 3);
  });
});
