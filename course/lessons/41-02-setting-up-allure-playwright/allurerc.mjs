import { defineConfig } from 'allure';

// The Allure 3 tool reads this file from the folder it runs
// in: the report's name, where it goes, and its plugin.
export default defineConfig({
  name: 'Orderly',
  output: './allure-report',
  plugins: {
    awesome: {
      options: { reportName: 'Orderly', singleFile: false },
    },
  },
});
