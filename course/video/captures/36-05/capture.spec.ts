// 36.5 The github reporter on real runs, both red on purpose (the lesson's deliberate failure): run 49126793180 of
// lesson-36-5-github-reporter.yml (one job, the github reporter: one annotation per failing browser, pointing at
// the line) and run 49126795188 of lesson-36-5-matrix.yml (two jobs with --reporter=list: no test annotations).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { openRun, savedTerminal } from '../github';

const ID = '36-05';
const L = 'course/lessons/36-05-the-github-reporter-and-its-matrix-caveat';

test.beforeAll(() => {
  savedTerminal(ID, 'single', `${L}/ci-log.txt`);
  savedTerminal(ID, 'matrix', `${L}/ci-matrix.txt`);
});

test('36.5 annotations from one job, none from the matrix', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('docs', 12, async () => {
    await d.docs('https://playwright.dev/docs/test-reporters', /^GitHub Actions annotations/, 3);
    await d.scroll(300, 3);
  });

  await d.beat('single', 18, async () => {
    await openRun(page, '49126793180');
    await d.point(page.getByRole('heading', { name: 'Annotations', exact: true }), 2);
    await d.point(page.getByText(/^\[webkit\] ›/).first(), 2.5);
    await d.point(page.getByText(/^\[chromium\] ›/).first(), 2.5);
    await d.point(page.getByText('Playwright Run Summary'), 2);
  });

  await d.beat('matrix', 16, async () => {
    await openRun(page, '49126795188');
    await d.point(page.getByRole('link', { name: /test \(webkit\)/ }).last(), 2);
    await d.point(page.getByRole('link', { name: /test \(chromium\)/ }).last(), 2);
    await d.point(page.getByRole('heading', { name: 'Annotations', exact: true }), 3);
  });
});
