import { test, expect } from '@playwright/test';
import { ESLint } from 'eslint';
import path from 'node:path';

// Lint this folder with the import rule, from inside a test.
const eslint = new ESLint({
  overrideConfigFile: path.join(
    __dirname,
    'import-rule.eslint.config.mjs',
  ),
});

test('imports that flow downward pass', async () => {
  const [result] = await eslint.lintFiles([
    path.join(__dirname, 'flows/add-customer.ts'),
  ]);
  console.log('add-customer.ts:', result.errorCount, 'errors');
  expect(result.errorCount).toBe(0);
});

test('a flow that imports a test fails', async () => {
  const [result] = await eslint.lintFiles([
    path.join(__dirname, 'flows/reuse-a-test.ts'),
  ]);
  const [problem] = result.messages;
  console.log(`line ${problem.line}: ${problem.message}`);
  expect(problem.ruleId).toBe('no-restricted-imports');
  expect(problem.message).toContain('Nothing imports a test');
});
