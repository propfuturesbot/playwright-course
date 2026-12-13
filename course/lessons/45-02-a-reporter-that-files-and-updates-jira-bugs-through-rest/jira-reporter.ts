import { createHash } from 'node:crypto';
import { stripVTControlCharacters } from 'node:util';
import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import { addComment, createBug, findOpenBug } from './jira';

function firstLine(message = 'no message') {
  return stripVTControlCharacters(message).split('\n')[0];
}

// One Jira bug per failing test: created the first time,
// commented on every later failure. Main branch only.
class JiraReporter implements Reporter {
  private failures = new Map<TestCase, TestResult>();

  onTestEnd(test: TestCase, result: TestResult) {
    // Keep the latest attempt; a later pass removes the entry.
    if (result.status === test.expectedStatus) {
      this.failures.delete(test);
    } else {
      this.failures.set(test, result);
    }
  }

  async onEnd(result: FullResult) {
    const env = process.env;
    if (!env.JIRA_API_TOKEN || env.GITHUB_REF_NAME !== 'main') {
      return;
    }
    const run = `${env.GITHUB_SERVER_URL}` +
      `/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`;

    for (const [test, last] of this.failures) {
      // File and title, without the empty root and project.
      const title = test.titlePath().filter(Boolean).join(' > ');
      // Jira labels have no spaces: a short id from the title.
      const label = 'pw-' + createHash('sha1')
        .update(title).digest('hex').slice(0, 10);
      const issue = test.annotations
        .find((a) => a.type === 'issue')?.description;
      const lines = [
        `Test: ${title}`,
        `Failure: ${firstLine(last.error?.message)}`,
        `Linked issue: ${issue ?? 'none'}`,
        `Run (${result.status}): ${run}`,
      ];
      try {
        const key = await findOpenBug(label);
        if (key) {
          await addComment(key, lines);
          console.log(`Jira: commented on ${key}`);
        } else {
          const created = await createBug(
            `Playwright: ${test.title} fails`, label, lines);
          console.log(`Jira: created ${created}`);
        }
      } catch (error) {
        // Jira being down must not change the test result.
        console.log(`Jira not updated: ${String(error)}`);
      }
    }
  }
}

export default JiraReporter;
