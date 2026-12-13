import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Orderly',
  output: './allure-report',
  plugins: {
    awesome: {
      options: { reportName: 'Orderly', singleFile: false },
    },
  },
});
