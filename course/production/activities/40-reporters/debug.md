# Debugging session 40: Every test passed, the nightly is red

## The situation

The nightly run uses a custom reporter that sends one Slack message from `onEnd` (lecture 40.5). Locally the run is always green, because no `SLACK_WEBHOOK_URL` is set and the reporter returns early. Last night every test passed, yet the job went red: Slack's webhook could not be reached, and the run's exit code was 1.

## Your task

Reproduce the nightly on your machine. The environment variables in the command make the reporter believe it runs on `main` with a webhook, and the webhook points at a local port where nothing listens (Slack is "down"). The reporter is added on top of the configured `list` reporter with `--add-reporter`. Check the exit code, find the cause, and fix `slack-reporter.broken.ts` so a Slack problem can never change the result of the run. Do not look at `slack-reporter.fixed.ts` or `fixed.spec.ts`.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4256 SLACK_WEBHOOK_URL=http://127.0.0.1:4797/none GITHUB_REF_NAME=main \
  npx playwright test -c course/production/activities 40-reporters/debug/broken.spec.ts \
  --add-reporter=./course/production/activities/40-reporters/debug/slack-reporter.broken.ts
echo "exit code: $?"
```

## Broken test

The test itself is fine; it is shown because it is what you run. The bug is in the reporter.

```ts
import { test, expect } from '@playwright/test';

// The nightly run: green tests, plus a Slack message from the custom
// reporter given on the command line (slack-reporter.broken.ts).
test('dashboard shows a customer count', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Customers' }),
  ).toContainText(/\d+/);
});
```

`slack-reporter.broken.ts`:

```ts
import type { FullResult, Reporter } from '@playwright/test/reporter';

// One Slack message per run, sent from onEnd (Lecture 40.5).
class SlackReporter implements Reporter {
  async onEnd(result: FullResult) {
    const webhook = process.env.SLACK_WEBHOOK_URL;
    if (!webhook || process.env.GITHUB_REF_NAME !== 'main') return;

    const response = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: `Orderly nightly: ${result.status}` }),
    });
    console.log(`Slack: ${response.status}`);
  }
}

export default SlackReporter;
```

## Hints

1. Read the lines printed after `1 passed`. Where does the error come from, the test or the reporter?
2. What happens to an error thrown inside `onEnd`?
3. Run the same command without `SLACK_WEBHOOK_URL`. Why is it green then?

## Questions

1. Why was the bug invisible on every developer's laptop?
2. What should the reporter do when Slack cannot be reached?
3. Your suite is later split into four shards. Where should the Slack message be sent from?

## Solution

```ts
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
```

`onEnd` may return a promise, and the run waits for it (Lecture 40.5), so a `fetch` that rejects inside `onEnd` is an error of the run itself: Playwright printed `TypeError: fetch failed` and exited with code 1 although the only test passed. The lecture's reporter wraps the post in `try`/`catch` and logs the problem instead of throwing, so "a Slack error is logged, never thrown, so it cannot change the test result" (Lecture 40.5). A reporter watches results; it should never decide them (Lecture 40.4). The early return for a missing webhook or another branch stays as it was (Lecture 40.5).

`fixed.spec.ts` is the same test as `broken.spec.ts`; run it with the fixed reporter:

```sh
ORDERLY_PORT=4256 SLACK_WEBHOOK_URL=http://127.0.0.1:4797/none GITHUB_REF_NAME=main \
  npx playwright test -c course/production/activities 40-reporters/debug/fixed.spec.ts \
  --add-reporter=./course/production/activities/40-reporters/debug/slack-reporter.fixed.ts
```

## Answers to the questions

1. The reporter sends only when `SLACK_WEBHOOK_URL` is set and `GITHUB_REF_NAME` is `main` (Lecture 40.5). On a laptop neither is set, so it returned before `fetch` and never failed.
2. Log the failure (`Slack message not sent: TypeError: fetch failed`) and let the run's result stand. The exit code must come from the tests, not from Slack (Lecture 40.5).
3. From the merge job: with shards, each shard runs its own reporter, so one message per run comes from the `merge-reports` step (Lecture 40.5, Lecture 37.4).

## Verified runs

2026-12-13, macOS, Playwright 1.66.0, Orderly started by the shared config on port 4256, nothing listening on port 4797. (During verification `--output` pointed to a private folder, because several sessions shared the activities `test-results` folder.)

Broken reporter, exit code 1:

```text
Running 1 test using 1 worker

  ✓  1 course/production/activities/40-reporters/debug/broken.spec.ts:5:1 › dashboard shows a customer count (145ms)

  1 passed (1.3s)
TypeError: fetch failed
    at SlackReporter.onEnd (.../40-reporters/debug/slack-reporter.broken.ts:9:22)
[cause]: Error: connect ECONNREFUSED 127.0.0.1:4797
```

The broken reporter without `SLACK_WEBHOOK_URL`: `1 passed`, exit code 0 (the laptop's view).

Fixed reporter, `--repeat-each=3`, exit code 0:

```text
Running 3 tests using 3 workers
  3 passed (1.4s)
Slack message not sent: TypeError: fetch failed
```
