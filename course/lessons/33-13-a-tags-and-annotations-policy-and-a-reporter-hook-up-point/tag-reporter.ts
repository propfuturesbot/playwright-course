import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import { TAG_POLICY } from './tag-policy';

// Counts final results per tag. Later integrations (a
// dashboard, a test case tool) hook in at the same events.
class TagReporter implements Reporter {
  private counts = new Map<string, Map<string, number>>();

  onTestEnd(test: TestCase, result: TestResult) {
    // Count only the last attempt of a test.
    if (result.retry < test.retries && result.status !== 'passed') {
      return;
    }
    const tags = test.tags.length ? test.tags : ['(no tag)'];
    for (const tag of test.tags) {
      if (!(tag in TAG_POLICY)) {
        console.log(`  tag not in policy: ${tag} (${test.title})`);
      }
    }
    for (const tag of tags) {
      const byStatus =
        this.counts.get(tag) ?? new Map<string, number>();
      const n = byStatus.get(result.status) ?? 0;
      byStatus.set(result.status, n + 1);
      this.counts.set(tag, byStatus);
    }
    for (const note of test.annotations) {
      if (note.type === 'issue') {
        console.log(`  issue: ${test.title}: ${note.description}`);
      }
    }
  }

  onEnd(result: FullResult) {
    const parts = [...this.counts].map(([tag, byStatus]) => {
      const text = [...byStatus]
        .map(([status, n]) => `${n} ${status}`)
        .join(', ');
      return `${tag} ${text}`;
    });
    console.log(`Tags (${result.status}): ${parts.join(' | ')}`);
  }
}

export default TagReporter;
