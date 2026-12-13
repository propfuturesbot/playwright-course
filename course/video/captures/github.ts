// Helpers for captures of real GitHub Actions runs of this (public) repository: the run pages are recorded
// signed out, as any viewer sees them. Step logs need a sign-in on github.com, so the terminal pane shows the
// same run's log as `gh run view` printed it when the run finished (saved in the lesson folder; first line = the
// command typed).
import { type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { REPO, terminal } from './lib';

export const RUNS = 'https://github.com/propfuturesbot/playwright-course/actions/runs/';

/** Open a run page (summary, a job, or /workflow) and wait for it to settle. */
export async function openRun(page: Page, runPath: string) {
  await page.goto(RUNS + runPath);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1000);
}

/** One step row of a job page, by the step name GitHub shows. */
export const stepRow = (page: Page, name: string) =>
  page.locator(`check-step[data-name="${name}"]`).first().locator('summary').first();

/** Write a terminal pane from saved `gh` outputs in the lesson folder. */
export function savedTerminal(id: string, name: string, ...files: string[]) {
  terminal(id, name, ...files.map((f) => fs.readFileSync(path.join(REPO, f), 'utf8')));
}
