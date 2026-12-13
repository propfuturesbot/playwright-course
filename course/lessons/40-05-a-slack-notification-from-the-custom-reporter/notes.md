# 40.5 A Slack notification from the custom reporter

- **Type:** demo
- **Code:** `slack-reporter.ts`, `slack.config.ts`, `nightly.yml`, `results.spec.ts`, `.github/workflows/lesson-40-5-nightly-slack.yml`, `ci-run.txt`, `ci-log.txt`
- **Playwright:** 1.66.0

## What it demonstrates

The custom reporter sends one Slack message per run from `onEnd`: the status, counts, the failed test titles and
a link to the CI run. It sends only when `SLACK_WEBHOOK_URL` is set and `GITHUB_REF_NAME` is `main`, and a Slack
error is logged, never thrown, so it cannot change the test result. `nightly.yml` runs it on a schedule with the
webhook URL from a repository secret. Ready-made options are named, not built: the `playwright-slack-report`
package and Allure 3's `slack` plugin.

## Commands on camera

No Slack workspace exists for the course yet. The message was sent to a local stand-in that answers like Slack's
incoming webhook (HTTP 200, body `ok`) and logs what it receives. From the repository root, with
`C=course/lessons/40-05-a-slack-notification-from-the-custom-reporter/slack.config.ts`:

```sh
REPORTER_DEMO=1 SLACK_WEBHOOK_URL=<local stand-in> GITHUB_REF_NAME=main GITHUB_SERVER_URL=https://github.com GITHUB_REPOSITORY=orderly/orderly-tests GITHUB_RUN_ID=123456 npx playwright test -c $C
REPORTER_DEMO=1 SLACK_WEBHOOK_URL=<local stand-in> GITHUB_REF_NAME=feature npx playwright test -c $C
REPORTER_DEMO=1 SLACK_WEBHOOK_URL=http://127.0.0.1:4797/none GITHUB_REF_NAME=main npx playwright test -c $C
```

Real results on 2026-12-12. Each run ends `1 failed`, `1 flaky`, `3 passed`, exit 1 (the failure is the demo test).

- main: the last line is `Slack: 200`, and the stand-in received exactly one POST, `application/json`:

  ```json
  {"text":"Orderly nightly: failed\npassed 3, failed 1, flaky 1\n• open orders count\nReport: https://github.com/orderly/orderly-tests/actions/runs/123456"}
  ```

- another branch: nothing sent, no `Slack:` line.
- nothing listening: `Slack message not sent: TypeError: fetch failed`; the exit code stays 1 because of the
  demo failure, not because of Slack.

On GitHub Actions: `.github/workflows/lesson-40-5-nightly-slack.yml` is `nightly.yml` without its schedule
(started by hand only). Real run 49127436852 on 2026-12-13, `success`: the repository has no
`SLACK_WEBHOOK_URL` secret yet, so the step's env shows `SLACK_WEBHOOK_URL:` empty, the run ends `2 skipped`,
`3 passed (3.1s)` and there is no `Slack:` line: the reporter returned before sending. `ci-run.txt` and
`ci-log.txt` hold the real `gh run view` output. Job logs on github.com need a sign-in, so the recording shows the
run page's step list and the saved log text.

Recorded by `course/video/captures/40-05/capture.spec.ts`: the three local runs above against a stand-in
(`course/video/captures/40-05/slack-stand-in.mjs`, HTTP 200 `ok`, logs each request), Slack's webhook docs, the
real CI run, and the `playwright-slack-report` repository on GitHub (npmjs.com shows a Cloudflare bot check to
the EC2 recording workers, so the package's own GitHub page stands in for its npm page).

With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (2 skipped, 3 passed (1.8s), chromium).

## Deliberate failure

Built in, switched on with `REPORTER_DEMO=1` (never committed as failing): "open orders count" expects `17` and the
seed has 16. Real output on 2026-12-12:

```text
    Error: expect(locator).toContainText(expected) failed

    Locator: getByRole('group', { name: 'Open orders' })
    Expected substring: "17"
    Received string:    "Open orders16"
    Timeout: 5000ms
```

The flaky stand-in fails its first attempt with `Error: first attempt fails` / `Expected: 1` / `Received: 0`.

## VERIFY

- Resolved: Slack incoming webhooks, https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks
  (read 2026-12-12): POST, `Content-type: application/json`, body `{"text": "..."}`, success is HTTP 200 with
  body `ok`; the webhook URL is a credential, keep it out of version control (Slack scans for leaked URLs and
  revokes them).
- Resolved: GitHub's default variables (https://docs.github.com/en/actions/reference/workflows-and-actions/variables):
  `GITHUB_REF_NAME` "The short ref name of the branch or tag", `GITHUB_SERVER_URL`, `GITHUB_REPOSITORY`,
  `GITHUB_RUN_ID`; the run URL is `$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID`.
- Resolved: `Reporter.onEnd` may return a promise (`onEnd?(result: FullResult): Promise<...> | void` in the
  installed 1.66.0 types), so the run waits for the post.
- Open (needs a free Slack workspace): create an incoming webhook, store it as the `SLACK_WEBHOOK_URL` secret, and
  record one real main-branch CI run posting to the channel. The workflow itself ran on GitHub (run 49127436852,
  no secret, nothing sent).
- Open: `playwright-slack-report` (npm) and Allure 3's `slack` plugin are named only; read their pages on
  recording day.
- Open: with shards, each shard runs its own reporter: send from the merge job instead (`merge-reports`, 37.4).
