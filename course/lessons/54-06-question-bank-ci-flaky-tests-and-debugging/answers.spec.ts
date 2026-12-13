import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import config from '../../../playwright.config';

// Reads a real workflow file of this repository.
const workflow = (name: string) => {
  const dir = path.join(__dirname, '../../../.github/workflows');
  return parse(fs.readFileSync(path.join(dir, name), 'utf8'));
};

test('CI: no browser cache, report even on failure', () => {
  const job = workflow('ci.yml').jobs.test;
  const steps: { uses?: string; run?: string; if?: string }[] =
    job.steps;
  const upload = steps.find((s) => s.uses?.includes('upload'));
  console.log(`upload runs if: ${upload?.if}`);
  const limit = job['timeout-minutes'] ?? 'none';
  console.log(`job timeout-minutes: ${limit}`);

  expect(upload?.if).toBe('${{ !cancelled() }}');
  expect(steps.some((s) => s.uses?.includes('cache'))).toBe(false);
  expect(steps.map((s) => s.run)).toContain(
    'npx playwright install --with-deps chromium',
  );
});

test('shards write blobs, one job merges them', () => {
  const { jobs } = workflow('lesson-37-4-merge-reports.yml');
  const shards = jobs['playwright-tests'].strategy.matrix;
  const merge = jobs['merge-reports'];
  console.log(`shards: ${shards.shardIndex.join(', ')}`);
  console.log(`merge job needs: ${merge.needs}`);

  expect(merge.if).toBe('${{ !cancelled() }}');
  expect(JSON.stringify(merge.steps)).toContain('merge-reports');
});

test('the config: globalTimeout, trace, retries', () => {
  console.log(`globalTimeout: ${config.globalTimeout} ms`);
  console.log(`trace: ${config.use?.trace}`);
  console.log(`retries here: ${config.retries}`);
  console.log(`workers here: ${config.workers ?? 'default'}`);

  expect(config.globalTimeout).toBe(60 * 60 * 1000);
  expect(config.use?.trace).toBe('on-first-retry');
});

test.describe('a flaky test', () => {
  test.describe.configure({ retries: 1 });

  // Stands in for a timing flake: red first, green on retry.
  test('fails once, then passes', async ({ page }, info) => {
    console.log(`attempt ${info.retry}`);
    await page.goto('/login');
    await expect(
      page.getByRole('button', { name: 'Sign in' }),
    ).toBeVisible();
    expect(info.retry, 'red on the first attempt').toBe(1);
  });
});
