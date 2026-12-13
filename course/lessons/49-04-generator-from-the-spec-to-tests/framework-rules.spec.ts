import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// Two of our framework rules, checked on the files themselves:
// the generator's shape, and actions only in page objects.
const read = (...p: string[]) =>
  fs.readFileSync(path.join(__dirname, ...p), 'utf8');
const generated = fs
  .readdirSync(path.join(__dirname, 'generated'))
  .filter((f) => f.endsWith('.spec.ts'));

test('generated: the plan, the seed, the steps', () => {
  expect(generated).toHaveLength(2);
  for (const file of generated) {
    const src = read('generated', file);
    expect(src.startsWith('// spec: ')).toBe(true);
    expect(src).toContain('// seed: ');
    expect(src).toMatch(/\/\/ 1\. /);
  }
});

test('the reshaped test acts only through the page object', () => {
  const src = read('reshaped', 'customers.spec.ts');

  expect(src).not.toContain('page.goto(');
  expect(src).not.toContain('.fill(');
  expect(src).not.toContain('.click(');
  expect(src).toContain('customerForm.submit(');
});
