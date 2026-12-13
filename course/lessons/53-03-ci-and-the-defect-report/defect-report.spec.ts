import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// A report a developer can act on: every defect has the fields of
// DEFECT-REPORT-TEMPLATE.md, and the evidence points at a real run.
const report = fs.readFileSync(
  path.join(__dirname, 'defect-report.md'),
  'utf8',
);
const defects = report.split(/^## /m).slice(1);
const fields = [
  'Severity',
  'Where',
  'Found by',
  'Steps',
  'Expected',
  'Actual',
  'Evidence',
];

test('the report lists at least one defect', () => {
  expect(defects.length).toBeGreaterThan(0);
});

test('every defect has every field and numbered steps', () => {
  for (const defect of defects) {
    for (const field of fields) {
      expect(defect).toContain(`- **${field}:**`);
    }
    expect(defect).toMatch(/^\s+1\. /m);
  }
});

test('the evidence names a GitHub Actions run', () => {
  expect(report).toMatch(/actions\/runs\/\d+/);
});
