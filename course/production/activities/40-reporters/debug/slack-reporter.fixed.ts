import type { FullResult, Reporter } from '@playwright/test/reporter';

// One Slack message per run, sent from onEnd (Lecture 40.5).
class SlackReporter implements Reporter {
  async onEnd(result: FullResult) {
    const webhook = process.env.SLACK_WEBHOOK_URL;
    if (!webhook || process.env.GITHUB_REF_NAME !== 'main') return;

    try {
      const response = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `Orderly nightly: ${result.status}` }),
      });
      console.log(`Slack: ${response.status}`);
    } catch (error) {
      // A Slack problem must never change the test result.
      console.log(`Slack message not sent: ${String(error)}`);
    }
  }
}

export default SlackReporter;
