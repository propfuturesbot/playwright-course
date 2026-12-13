// The lint setup of this lecture, run with:
// npx eslint -c <this file> <files>
import { defineConfig } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig([
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    languageOptions: {
      // Type-aware rules need the TypeScript project.
      parserOptions: { projectService: true },
    },
    rules: {
      // A promise nobody awaits: the classic silent bug.
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  {
    files: ['**/*.spec.ts', '**/*.scratch.ts'],
    // Includes playwright/missing-playwright-await.
    extends: [playwright.configs['flat/recommended']],
  },
]);
