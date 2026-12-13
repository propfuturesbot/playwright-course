import { test, expect } from '@playwright/test';
import path from 'node:path';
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

type Run = {
  id: number;
  labels: string[];
  runner_name: string;
  first_step: string;
};

test('each real run got its own runner', () => {
  // GitHub's real answer for the last two completed ci.yml runs,
  // saved with gh api on the date inside it (see notes.md).
  const file = path.join(__dirname, 'actions-runs.json');
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`saved from GitHub's API on ${saved.fetched}`);

  const runners: string[] = [];
  for (const run of saved.runs as Run[]) {
    console.log(
      `run ${run.id}: ${run.labels}, ${run.runner_name}, ` +
        `first step "${run.first_step}"`,
    );
    expect(run.labels).toEqual(['ubuntu-latest']);
    runners.push(run.runner_name);
  }
  expect(runners[0]).not.toBe(runners[1]);
});
