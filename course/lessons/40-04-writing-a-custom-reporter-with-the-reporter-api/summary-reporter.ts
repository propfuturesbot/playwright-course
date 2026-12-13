import { stripVTControlCharacters } from 'node:util';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

// Prints a summary in the team's own words at the end of a run.
// It watches results; it cannot change or fail a test.
class SummaryReporter implements Reporter {
  // The latest attempt of each test (a retry overwrites it).
  private last = new Map<TestCase, TestResult>();

  onBegin(config: FullConfig, suite: Suite) {
    const total = suite.allTests().length;
    console.log(`Orderly suite: ${total} tests starting`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.last.set(test, result);
  }

  onEnd(result: FullResult) {
    const counts = { expected: 0, unexpected: 0, flaky: 0,
      skipped: 0 };
    const lines: string[] = [];

    for (const [test, last] of this.last) {
      const outcome = test.outcome();
      counts[outcome]++;
      if (outcome === 'flaky') {
        lines.push(`FLAKY  ${test.title}`);
      }
      if (outcome === 'unexpected') {
        // Error messages carry terminal colours: remove them.
        const error = stripVTControlCharacters(
          last.error?.message ?? 'no message');
        const firstLine = error.split('\n')[0];
        const tags = test.tags.join(' ') || 'no tags';
        const notes = test.annotations
          .map((a) => `${a.type}: ${a.description}`)
          .join(', ');
        lines.push(`FAILED ${test.title} [${tags}] ${notes}`);
        lines.push(`       ${firstLine}`);
      }
    }

    console.log(`\nOrderly summary: ${result.status}`);
    console.log(
      `passed ${counts.expected}, failed ${counts.unexpected},` +
        ` flaky ${counts.flaky}, skipped ${counts.skipped}`,
    );
    lines.forEach((line) => console.log(line));
  }
}

export default SummaryReporter;
