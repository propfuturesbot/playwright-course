import { test, expect } from '@playwright/test';
import { join } from 'node:path';
import { missingPaths, referencedPaths } from './doc-paths';

const repo = join(__dirname, '..', '..', '..');
const docs = [
  'ARCHITECTURE.md',
  'BEST-PRACTICES.md',
  'ADOPTING.md',
];

// No browser: the docs check reads files, so it runs in seconds.
for (const name of docs) {
  test(`every file named in ${name} exists`, () => {
    const doc = join(__dirname, 'docs', name);

    expect(referencedPaths(doc).length).toBeGreaterThan(0);
    expect(missingPaths(doc, repo)).toEqual([]);
  });
}
