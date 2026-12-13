// Prints the five slowest test attempts from the JSON report.
// Run from this folder after a test run: node slowest.ts
import { readFileSync } from 'node:fs';
import type {
  JSONReport,
  JSONReportSuite,
} from '@playwright/test/reporter';

const path = 'test-results/results.json';
const report: JSONReport = JSON.parse(readFileSync(path, 'utf8'));

const rows: { test: string; ms: number }[] = [];
const walk = (suite: JSONReportSuite) => {
  for (const spec of suite.specs) {
    for (const test of spec.tests) {
      for (const result of test.results) {
        const name = `[${test.projectName}] ${spec.title}`;
        rows.push({
          test: `${name} (retry ${result.retry})`,
          ms: result.duration,
        });
      }
    }
  }
  suite.suites?.forEach(walk);
};

report.suites.forEach(walk);
rows.sort((a, b) => b.ms - a.ms);
console.table(rows.slice(0, 5));
