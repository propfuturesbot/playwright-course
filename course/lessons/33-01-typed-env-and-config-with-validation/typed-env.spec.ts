import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { loadEnv } from './env-schema';
import { createWorkspace } from '../_shared/workspace';

const config = path.join(__dirname, 'env.config.ts');

// Start the lesson's config in a child process with `vars`.
function runConfig(vars: Record<string, string>) {
  const env: NodeJS.ProcessEnv = { ...process.env, CI: '' };
  delete env.ORDERLY_API_TOKEN;
  return spawnSync('npx', ['playwright', 'test', '-c', config], {
    env: { ...env, ...vars },
    encoding: 'utf8',
  });
}

test('the schema names every bad variable', () => {
  expect(() => loadEnv({ ORDERLY_ENV: 'prod' })).toThrow(
    'Bad environment: ORDERLY_BASE_URL must be a URL; ' +
      'ORDERLY_API_TOKEN is missing; ' +
      'ORDERLY_ENV must be local or staging',
  );
});

test('a missing token stops the run at start-up', () => {
  const run = runConfig({
    ORDERLY_BASE_URL: 'http://localhost:4100',
  });
  const output = run.stdout + run.stderr;
  const line = output.match(/Bad environment: .*/)?.[0];
  console.log('exit', run.status, '|', line);
  expect(run.status).not.toBe(0);
  expect(line).toBe(
    'Bad environment: ORDERLY_API_TOKEN is missing',
  );
});

test('with every variable set, the run is green', async ({
  request,
}) => {
  test.setTimeout(60_000);
  const users = await createWorkspace(request);
  const run = runConfig({
    ORDERLY_BASE_URL: 'http://localhost:4100',
    ORDERLY_API_TOKEN: users.admin.token,
    ORDERLY_ENV: 'local',
  });
  const passed = run.stdout.match(/\d+ passed/)?.[0];
  console.log('exit', run.status, '|', passed);
  expect(run.status).toBe(0);
});
