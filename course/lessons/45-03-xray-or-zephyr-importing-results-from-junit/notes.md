# 45.3 Xray or Zephyr: importing results from JUnit

- **Type:** demo
- **Code:** `xray.config.ts`, `sign-in.spec.ts`, `xray-import.yml`, `.github/workflows/lesson-45-3-xray-import.yml`
- **Playwright:** 1.66.0

Written 2026-12-13. PAID: Xray and Zephyr are paid Jira Marketplace apps (trial only). A Jira Free site alone is not
enough: the run needs the Xray app installed on the site (trial) and an Xray API key. Not yet run.

## What it demonstrates

`xray.config.ts` uses `@xray-app/playwright-junit-reporter` 0.16.0 (maintained by Xray staff) with
`embedAnnotationsAsProperties` and `textContentAnnotations: ['test_description']`, writing
`test-results/xray-report.xml`. The workflow runs the tests, then (also after failures) authenticates at
`https://xray.cloud.getxray.app/api/v2/authenticate` with the Xray client id and secret, masks the returned token,
and posts the XML to `/api/v2/import/execution/junit?projectKey=<JIRA_PROJECT>`. Xray creates a Test Execution, and
a Test issue for each test case it does not know yet. After that first import, a `test_key` annotation with the
created key ties a test to its Test issue (shown in the spec's comment; no key is invented here). Zephyr is
described, not run: its upload hostname is unverified after the product rename (research/04 section 5D).

The reporter is installed in the workflow with `npm install --no-save`, not added to `package.json`.
`xray-import.yml` and `.github/workflows/lesson-45-3-xray-import.yml` are identical; only `workflow_dispatch`.

## Setup (owner, once)

- Install Xray (Cloud) on the Jira site from the Atlassian Marketplace (trial), in the project `JIRA_PROJECT`.
- Create an Xray API key (Jira > Apps > Xray > Global settings > API Keys) and store it as two repository secrets:
  `XRAY_CLIENT_ID` and `XRAY_CLIENT_SECRET`. These two names are new (not among the owner's existing secrets): Xray
  Cloud does not accept the Jira API token.
- Repository variable `JIRA_PROJECT` (already used by 45.2).

## Commands on camera

```sh
gh workflow run lesson-45-3-xray-import.yml
# locally, the XML only:
npm install --no-save @xray-app/playwright-junit-reporter@0.16.0
npx playwright test -c course/lessons/45-03-xray-or-zephyr-importing-results-from-junit/xray.config.ts
```

Real result (import response, Test Execution in Jira): TODO: run once secrets are set.

Local on 2026-12-13: `2 passed (948ms)`; `test-results/xray-report.xml` has both test cases and, for the annotated
one, `<property name="test_description">` with the text in CDATA.

## Deliberate failure

None.

## VERIFY

- Resolved: reporter options and the two REST calls from research/04 section 5C (Xray docs and the reporter's README).
- Resolved: the XML is produced by Playwright 1.66.0 with reporter 0.16.0 (above).
- Open (paid): whether the Xray trial installs on a Jira Free site and what it costs after the trial (Marketplace
  pricing tab, logged in). If it cannot be installed on Free, this lecture is recorded as "what it would take" only.
- Open: the authenticate response is a JSON string; the step strips the quotes with `tr`. Confirm on the first run.
