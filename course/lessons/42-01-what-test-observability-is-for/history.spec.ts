import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

type Report = {
  stats: { expected: number; unexpected: number };
  suites: {
    specs: { title: string; ok: boolean }[];
  }[];
};

test('ten nightly runs: one report vs the history', async ({
  baseURL,
}, testInfo) => {
  test.setTimeout(120_000);
  const config = path.join(__dirname, 'nightly.config.ts');
  const reports: Report[] = [];

  // Ten nights, ten JSON reports, kept side by side.
  for (let night = 1; night <= 10; night++) {
    const file = testInfo.outputPath(`night-${night}.json`);
    spawnSync('npx', ['playwright', 'test', '-c', config], {
      env: {
        ...process.env,
        NIGHT: String(night),
        BASE_URL: baseURL,
        PLAYWRIGHT_JSON_OUTPUT_NAME: file,
      },
    });
    reports.push(JSON.parse(fs.readFileSync(file, 'utf8')));
  }

  // One report answers for one night only.
  const last = reports[9].stats;
  console.log(
    `night 10 report: ${last.expected} passed, ` +
      `${last.unexpected} failed`,
  );

  // The stored history answers "which test is flaky?".
  const fails = new Map<string, number[]>();
  reports.forEach((report, i) => {
    for (const spec of report.suites[0].specs) {
      const nights = fails.get(spec.title) ?? [];
      if (!spec.ok) nights.push(i + 1);
      fails.set(spec.title, nights);
    }
  });
  for (const [title, nights] of fails) {
    console.log(
      `${title}: failed ${nights.length} of 10 nights` +
        (nights.length ? ` (night ${nights.join(', ')})` : ''),
    );
  }
  expect(last.unexpected).toBe(0);
  expect(fails.get('the order list answers')).toEqual([7]);
});
