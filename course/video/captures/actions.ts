// Pages of a real GitHub Actions run on the public course repo, as anyone sees them without signing in (the logs
// need a sign-in, so their real lines come from `gh run view --log`, saved in the lesson folder as ci-run.txt).
import { type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, REPO } from './lib';

export const RUNS = 'https://github.com/propfuturesbot/playwright-course/actions/runs';

/** The saved `gh run view --log` text of a lesson: its first line is the command that was typed. */
export function ciRun(lessonDir: string) {
  return fs.readFileSync(path.join(REPO, lessonDir, 'ci-run.txt'), 'utf8');
}

/** The run's summary page: title and status, then each job box of the graph. */
export async function runSummary(d: Director, page: Page, runId: string, jobs: string[], rest = 2) {
  await page.goto(`${RUNS}/${runId}`);
  await page.waitForLoadState('domcontentloaded');
  await d.pause(2);
  const main = page.locator('main');
  await d.point(main.getByText('Status', { exact: true }).first(), rest);
  for (const j of jobs) await d.point(main.getByRole('link', { name: j, exact: true }).filter({ visible: true }).first(), rest);
}

/** Scroll to the Artifacts table and point at each artifact by name. */
export async function artifacts(d: Director, page: Page, names: string[], rest = 2) {
  const h = page.getByRole('heading', { name: 'Artifacts' }).first();
  await h.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  await d.pause(1.5);
  await d.point(h, 1.5);
  for (const n of names) await d.point(page.getByText(n, { exact: true }).first(), rest);
}

/** One job's page: its steps, with the pointer resting on the step that ran the tests. */
export async function jobSteps(d: Director, page: Page, job: string, step: RegExp | string, rest = 3) {
  await d.click(page.getByRole('link', { name: job, exact: true }).filter({ visible: true }).first(), 2);
  await d.point(page.getByText(step).filter({ visible: true }).first(), rest);
}
