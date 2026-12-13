import { defineConfig } from 'allure';

// The app version comes from Orderly's version endpoint when
// the report is generated, and shows at the top of the report.
const response = await fetch('http://localhost:4100/api/version');
const { version } = await response.json();

export default defineConfig({
  name: 'Orderly',
  output: './allure-report',
  variables: { 'App version': version },
  // Categories group failures by what went wrong.
  categories: {
    rules: [
      {
        name: 'Wrong number on screen',
        matchers: {
          statuses: ['failed'],
          message: /toContainText/,
        },
      },
      {
        name: 'Broken tests',
        matchers: { statuses: ['broken'] },
      },
    ],
  },
  plugins: {
    awesome: {
      options: { reportName: 'Orderly', singleFile: false },
    },
  },
});
