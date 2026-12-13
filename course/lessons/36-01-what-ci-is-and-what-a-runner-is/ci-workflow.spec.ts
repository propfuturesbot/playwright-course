import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { parse } from 'yaml';

type Step = { name?: string; uses?: string; run?: string };

// The course repo's real CI workflow: the recipe the runner gets.
const workflow = parse(
  fs.readFileSync('.github/workflows/ci.yml', 'utf8'),
);

test('the job asks for a fresh ubuntu-latest runner', () => {
  const job = workflow.jobs.test;
  const steps: Step[] = job.steps;
  const recipe = steps.map((s) => s.uses ?? s.run ?? '');

  expect(job['runs-on']).toBe('ubuntu-latest');
  // An empty machine: the job brings everything itself.
  expect(recipe[0]).toBe('actions/checkout@v6');
  expect(recipe[1]).toBe('actions/setup-node@v6');
  expect(recipe).toContain('npm ci');
  expect(recipe).toContain(
    'npx playwright install --with-deps chromium',
  );
  expect(recipe).toContain('npx playwright test');
  steps.forEach((s) => console.log(`- ${s.name ?? s.uses}`));
});

test('each real run got its own runner @external', async ({
  request,
}) => {
  // owner/name from this clone's remote: no name in the code.
  const repo = execFileSync('git', ['remote', 'get-url', 'origin'])
    .toString()
    .trim()
    .replace(/^.*github\.com[:/]/, '')
    .replace(/\.git$/, '');
  const api = `https://api.github.com/repos/${repo}`;
  const { workflow_runs: runs } = await (
    await request.get(
      `${api}/actions/workflows/ci.yml/runs?status=completed`,
    )
  ).json();

  const runners: string[] = [];
  for (const run of runs.slice(0, 2)) {
    const { jobs } = await (await request.get(run.jobs_url)).json();
    const job = jobs[0];
    console.log(
      `run ${run.id}: ${job.labels}, ${job.runner_name}, ` +
        `first step "${job.steps[0].name}"`,
    );
    expect(job.labels).toEqual(['ubuntu-latest']);
    runners.push(job.runner_name);
  }
  expect(runners[0]).not.toBe(runners[1]);
});
