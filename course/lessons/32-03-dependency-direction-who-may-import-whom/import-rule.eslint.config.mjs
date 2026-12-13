// The import rule, as lint. Run with:
// npx eslint -c <this file> <folder>
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const NO_TESTS = {
  group: ['**/*.spec'],
  message: 'Nothing imports a test: move shared code down.',
};

export default defineConfig([
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
  },
  {
    // Flows and data: anything but a test file.
    files: ['**/flows/**/*.ts', '**/data/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [NO_TESTS] }],
    },
  },
  {
    // Pages sit below flows: they never import one.
    files: ['**/pages/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            NO_TESTS,
            {
              group: ['**/flows/**'],
              message: 'Pages sit below flows: never import up.',
            },
          ],
        },
      ],
    },
  },
]);
