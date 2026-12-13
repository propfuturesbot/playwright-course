# 45.2 A reporter that files and updates Jira bugs through REST

- **Type:** demo
- **Code:** `jira-reporter.ts`, `jira.ts`, `jira.config.ts`, `orders.spec.ts`, `jira-bugs.yml`, `.github/workflows/lesson-45-2-jira-bugs.yml`
- **Playwright:** 1.66.0

## What it demonstrates

A custom reporter keeps each test's latest failing attempt in `onTestEnd` and, in `onEnd`, files one Jira bug
per failing test through the Jira Cloud REST API v3: it searches for an open bug carrying the test's label
(`GET /rest/api/3/search/jql`), comments on it when found (`POST /rest/api/3/issue/{key}/comment`) or creates one
(`POST /rest/api/3/issue`). Auth is Basic with email and API token. The label is a short hash of the test's title
path, the description (ADF) holds the error, the test's `issue` annotation and the run link. It runs only on the
main branch with a token present, and a Jira error is logged, never thrown.

## CI workflow (added 2026-12-13, now that a Jira site exists)

`jira-bugs.yml` and `.github/workflows/lesson-45-2-jira-bugs.yml` are identical and run only on
`workflow_dispatch`. They start Orderly, run `jira.config.ts` with `REPORTER_DEMO=1` (input `demo_failure`, default
on) and pass the Jira settings. Owner setup: repository secret `JIRA_API_TOKEN` (an Atlassian API token of the
account in `JIRA_EMAIL`); repository variables `JIRA_BASE_URL` (`https://<site>.atlassian.net`, no trailing slash),
`JIRA_EMAIL` and `JIRA_PROJECT` (the project key). The reporter acts only when `GITHUB_REF_NAME` is `main`, so
dispatch it on `main`. With the demo failure the job ends red on purpose.

```sh
gh workflow run lesson-45-2-jira-bugs.yml            # first run: "Jira: created <KEY>"
gh workflow run lesson-45-2-jira-bugs.yml            # second run: "Jira: commented on <KEY>"
```

Real results on 2026-12-13 (project `KAN`, a team-managed project):

- Run 49123457820: `Jira not updated: Error: Jira /rest/api/3/issue: HTTP 400`. Fixed in `jira.ts`: the issue
  type now comes from `GET /rest/api/3/issue/createmeta/KAN/issuetypes` (Bug if the project has it, else Task) and is
  sent as `issuetype: { id }`; a failed call now prints Jira's error body.
- Run 49123869788: `1 failed`, `1 passed (12.4s)`, then `Jira: created KAN-4`; the job ends red by design.
- Run 49124256708 (the same again): `Jira: commented on KAN-4`; the dedupe by label works.

## Commands on camera

No Jira site exists for the course yet. The reporter was run against a local stand-in that implements the three
endpoints (search, create, comment) the way the OpenAPI document describes them and logs every request. From the
repository root, with `C=course/lessons/45-02-a-reporter-that-files-and-updates-jira-bugs-through-rest/jira.config.ts`:

```sh
JIRA_BASE_URL=<stand-in> JIRA_EMAIL=bot@orderly.test JIRA_API_TOKEN=test-token JIRA_PROJECT=ORD GITHUB_REF_NAME=main GITHUB_SERVER_URL=https://github.com GITHUB_REPOSITORY=orderly/orderly-tests GITHUB_RUN_ID=101 REPORTER_DEMO=1 npx playwright test -c $C
# the same again: the second failure of the same test
```

Real results on 2026-12-12. Each run: `1 failed`, `1 passed (11.4s)`, exit 1 (the demo failure).

- First run, last line `Jira: created ORD-101`. The stand-in received
  `GET /rest/api/3/search/jql?jql=project+%3D+ORD+AND+labels+%3D+%22pw-eae1125e35%22+AND+statusCategory+%21%3D+Done&fields=summary&maxResults=1`
  with `Authorization: Basic Ym90QG9yZGVybHkudGVzdDp0ZXN0LXRva2Vu` (base64 of `bot@orderly.test:test-token`), then
  `POST /rest/api/3/issue`:

  ```json
  {"fields":{"project":{"key":"ORD"},"issuetype":{"name":"Bug"},"summary":"Playwright: open orders count fails","labels":["playwright","pw-eae1125e35"],"description":{"type":"doc","version":1,"content":[{"type":"paragraph","content":[{"type":"text","text":"Test: orders.spec.ts > open orders count"}]},{"type":"paragraph","content":[{"type":"text","text":"Failure: Error: expect(locator).toContainText(expected) failed"}]},{"type":"paragraph","content":[{"type":"text","text":"Linked issue: https://orderly-course.atlassian.net/browse/ORD-12"}]},{"type":"paragraph","content":[{"type":"text","text":"Run (failed): https://github.com/orderly/orderly-tests/actions/runs/101"}]}]}}}
  ```

- Second run, last line `Jira: commented on ORD-101`: the same search found the bug, then
  `POST /rest/api/3/issue/ORD-101/comment` with `{"body": <the same ADF paragraphs>}`. (The run id in that comment
  is also 101 because of the rehearsal script, not the reporter.)
- Jira unreachable: `Jira not updated: TypeError: fetch failed`; the exit code is still the tests' own.
- A branch other than `main`: no request at all.

With the repo config: `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (1 skipped, 1 passed (951ms), chromium).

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


Two real bugs found on the first run against the stand-in, both fixed in the code above: `test.titlePath()` starts
with an empty root and an empty project name, so the title read `Test:  > orders.spec.ts > ...`
(`.filter(Boolean)` drops them); and the error message carried terminal colour codes into the Jira description
(`stripVTControlCharacters` removes them).

## VERIFY

- Resolved: Basic auth (https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/, read
  2026-12-12): `email:api_token` base64 in `Authorization: Basic ...`; "Authentication using passwords has been
  deprecated".
- Resolved: the three calls, from Atlassian's own OpenAPI document for REST v3
  (https://developer.atlassian.com/cloud/jira/platform/swagger-v3.v3.json, downloaded 2026-12-12):
  `GET /rest/api/3/search/jql` "Search for issues using JQL enhanced search" (params `jql`, `maxResults`, `fields`;
  response has `issues`); the old `GET /rest/api/3/search` is marked deprecated, "Currently being removed";
  `POST /rest/api/3/issue` "Create issue" returns 201 with `id`, `key`, `self`; its example body has
  `fields.summary`, `fields.labels`, `fields.issuetype`, and `fields.description` as an ADF document
  (`{ type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] }`); the docs say
  `description` "take[s] Atlassian Document Format content"; `project: { key: ... }` appears in the document's
  examples; `POST /rest/api/3/issue/{issueIdOrKey}/comment` "Add comment" takes `{ body: <ADF> }` and returns 201.
- Resolved: the reporter logic was run end to end against a local stand-in that implements those three paths and
  logs each request (results above), including the Basic header.
- Open (blocking for "Real on screen"): a Jira Free site, project `ORD`, an API token, and two real failing CI
  runs. Resolved on 2026-12-13: the create call with `issuetype: { name: 'Bug' }` gave HTTP 400 on `KAN` (Jira's body
  was not printed then, so the exact field is not known); with the type id from create metadata it succeeded. Confirm API tokens work on Jira Free.
- Resolved (2026-12-13): the workflow step is written (above): token as a secret, the other three as variables.
- Open: the `issue` annotation in `orders.spec.ts` links to `orderly-course.atlassian.net/browse/ORD-12`, a
  stand-in; point it at a real story on the owner's site before recording.
