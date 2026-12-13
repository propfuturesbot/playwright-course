// Helpers for the captures of lessons that run on a paid service through GitHub Actions (42.x-45.x).
// What a worker can record without anyone's sign-in: the public Actions pages of this repository (run summary and
// job steps; GitHub shows the log text only to signed-in users), the real log lines of the run's test step
// (an excerpt of `gh run view <run> --log`, fetched once and kept as captures/<id>/run-<run>.txt with the grep that
// selected them in run-<run>.grep), and stills of the vendor's dashboard taken from the owner's signed-in browser
// with account names blurred (captures/<id>/*.jpg). A still is shown as a page of its own, never altered.
import { type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { Director, terminal } from './lib';

export const REPO_URL = 'https://github.com/propfuturesbot/playwright-course';

/** The terminal pane: the real log lines of each run's test step, one `gh run view` per run. */
export function ciTerminal(id: string, name: string, runs: string[]) {
  const parts = runs.map((r) => `gh run view ${r} --log\n` + fs.readFileSync(path.join(__dirname, id, `run-${r}.txt`), 'utf8'));
  terminal(id, name, ...parts);
}

/** The public summary page of a run, with the pointer on its job. */
export async function runPage(d: Director, page: Page, run: string, job = 'test') {
  await page.goto(`${REPO_URL}/actions/runs/${run}`);
  await page.waitForLoadState('networkidle').catch(() => {});
  await d.pause(2);
  await d.point(page.getByRole('link', { name: job, exact: true }).first(), 3);
}

/** The public job page: the list of steps, with the pointer on one of them. */
export async function jobPage(d: Director, page: Page, run: string, jobId: string, step: string) {
  await page.goto(`${REPO_URL}/actions/runs/${run}/job/${jobId}`);
  await page.waitForLoadState('networkidle').catch(() => {});
  await d.pause(1.5);
  await d.point(page.locator('.CheckStep-titleName', { hasText: step }).first(), 3);
}

/** A still of a vendor dashboard (captures/<id>/<file>), fitted to the page. */
export async function still(page: Page, id: string, file: string) {
  const b64 = fs.readFileSync(path.join(__dirname, id, file)).toString('base64');
  await page.setContent(
    `<html><body style="margin:0;background:#fff;height:100vh;display:flex;align-items:center;justify-content:center">` +
      `<img src="data:image/jpeg;base64,${b64}" style="max-width:100vw;max-height:100vh"></body></html>`,
  );
}
