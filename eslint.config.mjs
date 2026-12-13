import { defineConfig, globalIgnores } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'app/',
    // The video tooling is its own package with its own checks.
    'course/video/',
    // Debugging sessions: broken.spec.ts files are wrong on purpose
    // (a missing await, a bad locator). Run with -c course/production/activities.
    'course/production/activities/',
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
      // base.extend<{}, WorkerFixtures>() is how the Playwright docs
      // type worker-scoped fixtures (lesson 15.5).
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowObjectTypes: 'always' },
      ],
    },
  },
  {
    // Seed tests exactly as `npx playwright init-agents` writes them
    // (lessons 49.1 and 49.2): an empty body with unused imports.
    files: ['**/seed.spec.ts', '**/generated-seed.spec.ts'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' },
  },
  {
    files: ['**/*.spec.ts'],
    extends: [playwright.configs['flat/recommended']],
  },
]);
