import { defineConfig } from 'allure';

// The workflow puts the last published history.jsonl here
// before generate, so the new report continues the trend.
export default defineConfig({
  name: 'Orderly',
  output: './allure-report',
  historyPath: './history.jsonl',
  plugins: {
    awesome: {
      options: { reportName: 'Orderly', singleFile: false },
    },
  },
});
