import { defineConfig, globalIgnores } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'app/',
    // The video tooling is its own package with its own checks.
    'course/video/',
    '.claude/',
    'node_modules/',
    'playwright-report/',
    'test-results/',
    'blob-report/',
    '**/test-results/',
  ]),
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // A Playwright call without await is the classic silent bug.
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  {
    files: ['**/*.spec.ts'],
    extends: [playwright.configs['flat/recommended']],
  },
]);
