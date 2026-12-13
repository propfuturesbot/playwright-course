// 36.7 Secrets on a real runner: run 49126799916 of .github/workflows/lesson-36-7-secrets.yml. The repository has
// no ADMIN_EMAIL / ADMIN_PASSWORD secret and no ORDERLY_URL variable, so they reach the step as empty strings and
// the hosted test skips itself, which is what a fork's pull request gets. The terminal shows that step's log.
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal, stepRow } from '../github';

const ID = '36-07';
const L = 'course/lessons/36-07-secrets-and-environments';
const RUN = '49126799916';

test.beforeAll(() => savedTerminal(ID, 'run', `${L}/ci-log.txt`));

test('36.7 the run with no secrets', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('workflow', 14, async () => {
    await openRun(page, `${RUN}/workflow`);
    await d.pointText(page.locator('body'), 'ORDERLY_ADMIN_EMAIL', 3);
    await d.pointText(page.locator('body'), 'ORDERLY_ADMIN_PASSWORD', 3);
  });

  await d.beat('steps', 12, async () => {
    await openRun(page, RUN);
    await d.click(page.getByRole('link', { name: /^hosted/ }).last(), 2);
    await d.point(stepRow(page, 'Run the hosted tests'), 3);
  });

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/ci-intro', /^Properly handling Secrets/, 4);
  });
});
