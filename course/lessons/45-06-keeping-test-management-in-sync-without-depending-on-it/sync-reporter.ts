import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

type Row = { caseId: string; status: string };

// Sends each test's case ID and status to the test-management
// tool after the run. It never changes the run's result.
class SyncReporter implements Reporter {
  private rows: Row[] = [];

  onTestEnd(test: TestCase, result: TestResult) {
    // Light metadata: the case ID is part of the title.
    const caseId = test.title.match(/\bC\d+\b/)?.[0];
    if (caseId) this.rows.push({ caseId, status: result.status });
  }

  async onEnd(result: FullResult) {
    const env = process.env;
    // Guarded: a token present, and the main branch only.
    if (!env.TM_API_TOKEN || env.GITHUB_REF_NAME !== 'main') {
      console.log('Test management: skipped (no token or branch)');
      return;
    }
    try {
      const response = await fetch(`${env.TM_URL}/api/results`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.TM_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          run: result.status,
          rows: this.rows,
        }),
        // A slow tool must not hold the build either.
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      console.log(`Test management: ${this.rows.length} sent`);
    } catch (error) {
      // A warning, not a failure: junit.xml keeps the results.
      console.log(`Test management not updated: ${String(error)}`);
      console.log('Results kept in test-results/junit.xml');
    }
  }
}

export default SyncReporter;
