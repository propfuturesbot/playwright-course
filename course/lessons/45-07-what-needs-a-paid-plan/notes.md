# 45.7 What needs a paid plan

- **Type:** demo
- **Code:** `paid-plan.spec.ts` (reads 45.1 and the section 45 workflows)
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The bill is visible in the config: each integration of section 45 names the account it needs in its secrets.
Test 1 reads 45.1's `linked.spec.ts`: an `issue` annotation and a `@smoke` tag, and no `process.env` at all, so
annotations and tags need no account. Test 2 reads every `lesson-45-*` workflow, lists its `secrets.*` names, checks
each workflow uses one vendor's secrets, and prints who bills for them from a small table (prices from the outline,
read 2026-12-13): `JIRA_*` (45.2) Jira only, Jira Free up to 10 users; `XRAY_*` (45.3) a paid Marketplace app billed
per Jira user; `TESTRAIL_*` (45.4, 45.5) no free plan, from 22 dollars per user per month.

## Commands on camera

```sh
npx playwright test course/lessons/45-07-what-needs-a-paid-plan --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS):

```text
Running 2 tests using 1 worker

45.1 annotations and tags: no secret, no bill
  ✓  1 [chromium] › paid-plan.spec.ts:16:1 › annotations and tags need no account (2ms)
lesson-45-2-jira-bugs.yml: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN
  -> Jira only: Jira Free has up to 10 users
lesson-45-3-xray-import.yml: XRAY_CLIENT_ID, XRAY_CLIENT_SECRET
  -> Xray: paid Marketplace app, billed per Jira user
lesson-45-4-testrail.yml: TESTRAIL_HOST, TESTRAIL_USERNAME, TESTRAIL_API_KEY
  -> TestRail: no free plan, from $22 per user/month
lesson-45-5-testrail-case-ids.yml: TESTRAIL_HOST, TESTRAIL_USERNAME, TESTRAIL_API_KEY
  -> TestRail: no free plan, from $22 per user/month
  ✓  2 [chromium] › paid-plan.spec.ts:27:1 › each upload names its bill in its secrets (2ms)

  2 passed (704ms)
```

Only the Jira path has run for real so far (45.2: KAN-4, run 49123869788); 45.3-45.5 are written, not run.

## Deliberate failure

None.

## VERIFY

- Resolved: secret names from the committed workflows.
- Open: prices (Jira Free 10 users, Xray/Zephyr per-user billing, TestRail 22 to 78 dollars) change: check them on
  recording day (outline VERIFY).
