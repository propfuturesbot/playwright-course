import { defineConfig } from 'allure';

// History lives in one JSONL file. Each generate reads it and,
// with appendHistory (true by default), adds this run to it.
export default defineConfig({
  name: 'Orderly',
  output: './allure-report',
  historyPath: './history.jsonl',
  appendHistory: true,
  plugins: {
    awesome: {
      options: { reportName: 'Orderly', singleFile: false },
    },
  },
});
