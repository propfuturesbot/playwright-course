import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const repo = path.join(__dirname, '../../..');
const workflows = path.join(repo, '.github/workflows');

// Who bills for a secret. Prices read on 2026-12-13: check
// them again on the day you propose the integration.
const bills: Record<string, string> = {
  JIRA: 'Jira only: Jira Free has up to 10 users',
  XRAY: 'Xray: paid Marketplace app, billed per Jira user',
  TESTRAIL: 'TestRail: no free plan, from $22 per user/month',
};

test('annotations and tags need no account', () => {
  const spec = fs.readFileSync(path.join(__dirname, '..',
    '45-01-linking-tests-to-issues-with-annotations-and-tags',
    'linked.spec.ts'), 'utf8');
  expect(spec).toContain("type: 'issue'");
  expect(spec).toContain("tag: '@smoke'");
  // No secret, no call: the links are text in the report.
  expect(spec).not.toContain('process.env');
  console.log('45.1 annotations and tags: no secret, no bill');
});

test('each upload names its bill in its secrets', () => {
  const files = fs.readdirSync(workflows)
    .filter((f) => f.startsWith('lesson-45-'));
  for (const file of files) {
    const yml = fs.readFileSync(path.join(workflows, file), 'utf8');
    const secrets = [...yml.matchAll(/secrets\.([A-Z_]+)/g)]
      .map((m) => m[1]);
    const vendor = secrets[0].split('_')[0];
    console.log(`${file}: ${[...new Set(secrets)].join(', ')}`);
    console.log(`  -> ${bills[vendor]}`);
    // One vendor per workflow: one bill to explain.
    expect(secrets.every((s) => s.startsWith(vendor))).toBe(true);
    expect(bills[vendor]).toBeDefined();
  }
});
