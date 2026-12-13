#!/usr/bin/env node
// Fails when a rules file names an npm script or a path that
// does not exist. Usage: node lint-rules.mjs [rules.md]
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..', '..');
const file = process.argv[2] ?? join(here, 'AGENTS.md');
const pkg = JSON.parse(
  readFileSync(join(repo, 'package.json'), 'utf8'),
);
const scripts = Object.keys(pkg.scripts ?? {});

// A backticked text is a path when it has a slash and no
// placeholder such as <folder>.
const isPath = (text) =>
  text.includes('/') && !/[<>*\s]/.test(text);

const problems = [];
const lines = readFileSync(file, 'utf8').split('\n');
lines.forEach((line, i) => {
  const where = `${relative(repo, file)}:${i + 1}`;
  for (const [, code] of line.matchAll(/`([^`]+)`/g)) {
    const run = code.match(/^npm run ([\w:-]+)/);
    if (run && !scripts.includes(run[1])) {
      problems.push(`${where} names "npm run ${run[1]}", ` +
        'which is not in package.json');
    }
    for (const word of code.split(' ').filter(isPath)) {
      if (!existsSync(join(repo, word))) {
        problems.push(`${where} names ${word}, which does ` +
          'not exist');
      }
    }
  }
});

for (const problem of problems) console.log(`x ${problem}`);
console.log(problems.length
  ? `${problems.length} stale rule(s)`
  : `ok: every command and path in ${relative(repo, file)}`);
process.exit(problems.length ? 1 : 0);
