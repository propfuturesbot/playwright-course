import { defineConfig } from 'allure';

// Part two: the Allure 3 report tool reads this file. Allure 2,
// the Java command-line tool, has no such file.
export default defineConfig({
  name: 'Orderly: which Allure?',
  output: './allure-report',
  plugins: {
    awesome: { options: { singleFile: false } },
  },
});
