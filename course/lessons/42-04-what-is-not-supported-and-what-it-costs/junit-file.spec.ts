import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// What the JUnit fallback really sends: run junit.config.ts
// (the 42.2 tests), then read the file datadog-ci would upload.
const config = path.join(__dirname, 'junit.config.ts');
const junit = path.join(__dirname, 'test-results/junit.xml');

test('the JUnit file: names, times and results only', () => {
  test.setTimeout(120_000);
  execFileSync('npx', ['playwright', 'test', '-c', config], {
    // Reuse the Orderly that is already running on port 4100.
    env: { ...process.env, CI: '' },
    stdio: 'pipe',
  });
  const xml = fs.readFileSync(junit, 'utf8');

  expect(xml).toMatch(/<testsuites [^>]*tests="3"/);
  expect(xml).toMatch(/<testsuites [^>]*failures="0"/);
  expect(xml.match(/<testcase /g)).toHaveLength(3);
  expect(xml).toContain('name="the order list has rows"');
  // No steps, no trace, no screenshots: that is the cost.
  expect(xml).not.toContain('trace.zip');
});
