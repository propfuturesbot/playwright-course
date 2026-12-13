import { test, expect } from '@playwright/test';

// The same check inside the test suite, so CI fails early
// on an old Node.js instead of somewhere strange later.
test('runs on a supported Node.js', () => {
  const major = Number(process.versions.node.split('.')[0]);
  expect([22, 24, 26]).toContain(major);
});
