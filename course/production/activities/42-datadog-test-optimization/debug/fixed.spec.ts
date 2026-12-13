import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// A do-it-yourself test history: three nights of the nightly
// suite, one JSON report each, results grouped by test title.
const config = path.join(__dirname, 'nightly.config.ts');

test('three nights, one history line per test', async ({
  baseURL,
}, testInfo) => {
  test.setTimeout(90_000);
  const history = new Map<string, string[]>();
  for (let night = 1; night <= 3; night++) {
    const file = testInfo.outputPath(`night-${night}.json`);
    spawnSync('npx', ['playwright', 'test', '-c', config], {
      env: {
        ...process.env,
        SUITE: 'fixed-nightly.ts',
        NIGHT: String(night),
        BASE_URL: baseURL,
        OUT_DIR: testInfo.outputPath(`night-${night}`),
        PLAYWRIGHT_JSON_OUTPUT_NAME: file,
      },
    });
    const report = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const spec of report.suites[0].specs) {
      const runs = history.get(spec.title) ?? [];
      history.set(spec.title, [...runs, spec.ok ? 'pass' : 'FAIL']);
    }
  }
  console.log(history);
  // Two tests in the suite: the history must have two lines.
  expect([...history.keys()]).toHaveLength(2);
  expect(history.get('the order list answers')).toEqual([
    'pass', 'FAIL', 'pass',
  ]);
});
