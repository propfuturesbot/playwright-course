#!/usr/bin/env node
// Checks course/lessons against course/LESSON-FORMAT.md and prints
// a table of the lectures it found. Run: npm run lint:lessons
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const root = join(repo, 'course', 'lessons');
const MAX = 68;
const BANNED = [
  ['waitForTimeout', /waitForTimeout/],
  ['.only', /\.only\b/],
  ['page.$', /page\.\$/],
  // locator.type('text') is deprecated; dialog.type() and
  // consoleMessage.type() take no argument and stay allowed.
  ['.type(text)', /\.type\(\s*[^)\s]/],
];
const SECTIONS = [
  '## What it demonstrates',
  '## Commands on camera',
  '## Deliberate failure',
  '## VERIFY',
];
const isCode = (name) => /\.(ts|js|mjs|cjs)$/.test(name);
const slugOf = (title) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const problems = [];
const rows = [];

const checkCode = (file) => {
  const where = relative(repo, file);
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (line.length > MAX) {
      problems.push(`${where}:${i + 1} is ${line.length} chars (max ${MAX})`);
    }
    for (const [name, pattern] of BANNED) {
      if (pattern.test(line)) problems.push(`${where}:${i + 1} uses ${name}`);
    }
  });
};

const folders = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const folder of folders) {
  const dir = join(root, folder);
  const files = readdirSync(dir, { recursive: true }).map(String);
  const own = files.filter(isCode).filter((f) => !f.includes('test-results'));
  own.forEach((file) => checkCode(join(dir, file)));
  if (folder.startsWith('_')) continue; // shared helpers, not a lecture

  const fail = (message) => problems.push(`${folder}: ${message}`);
  const id = folder.match(/^(\d{2})-(\d{2})-([a-z0-9-]+)$/);
  if (!id) {
    fail('folder name must be SS-LL-slug');
    continue;
  }
  if (!existsSync(join(dir, 'notes.md'))) {
    fail('missing notes.md');
    continue;
  }
  const notes = readFileSync(join(dir, 'notes.md'), 'utf8');
  const heading = notes.match(/^# (\d+)\.(\d+) (.+)$/m);
  const type = notes.match(/^- \*\*Type:\*\* (demo|concept|interview)\b/m)?.[1];
  const codeLine = notes.match(/^- \*\*Code:\*\* (.+)$/m)?.[1] ?? '';
  const named = [...codeLine.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

  if (!heading) fail('notes.md must start with "# S.L Title"');
  else {
    if (Number(heading[1]) !== Number(id[1]) || Number(heading[2]) !== Number(id[2])) {
      fail(`notes.md says ${heading[1]}.${heading[2]}, the folder says otherwise`);
    }
    if (slugOf(heading[3]) !== id[3]) fail(`slug should be ${slugOf(heading[3])}`);
  }
  if (!type) fail('notes.md needs "- **Type:** demo | concept | interview"');
  for (const file of named) {
    const found = existsSync(join(dir, file)) || existsSync(join(repo, file));
    if (!found) fail(`notes.md names ${file}, which does not exist`);
  }
  if (type === 'demo') {
    if (named.length === 0) fail('a demo needs a "- **Code:**" line with a file');
    for (const section of SECTIONS) {
      if (!notes.includes(section)) fail(`notes.md is missing "${section}"`);
    }
  }
  rows.push({
    lecture: heading ? `${heading[1]}.${heading[2]}` : '?',
    type: type ?? '?',
    code: own.length,
    folder,
  });
}

console.table(rows);
for (const problem of problems) console.log(`  x ${problem}`);
console.log(
  problems.length
    ? `\n${problems.length} problem(s) in ${rows.length} lecture(s)`
    : `ok: ${rows.length} lecture(s) follow the format`,
);
process.exit(problems.length ? 1 : 0);
