import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

// One Slack message per run, sent from onEnd: counts, what
// failed, and a link to the CI run that has the report.
class SlackReporter implements Reporter {
  private last = new Map<TestCase, TestResult>();

  onTestEnd(test: TestCase, result: TestResult) {
    this.last.set(test, result);
  }

  async onEnd(result: FullResult) {
    const webhook = process.env.SLACK_WEBHOOK_URL;
    const branch = process.env.GITHUB_REF_NAME;
    // Only the main branch, and only when the secret exists.
    if (!webhook || branch !== 'main') return;

    const tests = [...this.last.keys()];
    const count = (outcome: string) =>
      tests.filter((t) => t.outcome() === outcome).length;
    const failed = tests
      .filter((t) => t.outcome() === 'unexpected')
      .map((t) => `• ${t.title}`);

    const env = process.env;
    const run = `${env.GITHUB_SERVER_URL}` +
      `/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`;
    const text = [
      `Orderly nightly: ${result.status}`,
      `passed ${count('expected')}, failed ${count('unexpected')}` +
        `, flaky ${count('flaky')}`,
      ...failed,
      `Report: ${run}`,
    ].join('\n');

    try {
      const response = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      console.log(`Slack: ${response.status}`);
    } catch (error) {
      // A Slack problem must never change the test result.
      console.log(`Slack message not sent: ${String(error)}`);
    }
  }
}

export default SlackReporter;
