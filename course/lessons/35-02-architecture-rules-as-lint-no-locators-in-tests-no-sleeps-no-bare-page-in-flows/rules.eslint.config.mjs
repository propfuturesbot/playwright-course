// The framework's layer rules, run with:
// npx eslint -c <this file> <files>
import { defineConfig } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

const LOCATOR_CALL =
  'CallExpression[callee.property.name=' +
  '/^(locator|getBy[A-Za-z]+)$/]';

export default defineConfig([
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    plugins: { playwright },
    rules: {
      // Rule 2, everywhere: no hard waits.
      'playwright/no-wait-for-timeout': 'error',
    },
  },
  {
    // Rule 1: specs ask page objects, they never locate.
    files: ['**/*.spec.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: LOCATOR_CALL,
          message:
            'No locators in specs: add it to a page object.',
        },
      ],
    },
  },
  {
    // Rule 3: flows use page objects, not the bare page.
    files: ['**/flows/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Identifier[name="page"]',
          message:
            'No bare page in flows: pass a page object.',
        },
      ],
    },
  },
]);
