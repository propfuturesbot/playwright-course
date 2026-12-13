# 52.2 From ticket to test plan to PR

- **Type:** demo
- **Code:** `story.md`, `scenarios.md`, `ticket.ts`, `customers-export.spec.ts`, `pr-description.md`
- **Playwright:** 1.66.0

## What it demonstrates

One story goes the whole chain: the Jira story (`story.md`, the text for the ticket), the scenario list the agent
writes from it with a person's approval column (`scenarios.md`: CSV-01 and CSV-02 approved, CSV-03 rejected), the
tests for the approved rows only, and the draft pull request text (`pr-description.md`). The tests in
`customers-export.spec.ts` sign in as a manager on a fresh workspace, click "Export CSV" and read the downloaded
`customers.csv`: all 60 customers (not just the visible page of 10), and only the 6 matching ones after a
search. Both carry an `issue` annotation whose description is the ticket link, so the HTML report links back to
the story.

## Commands on camera

```sh
ORDERLY_TICKET_URL=https://<your-site>.atlassian.net/browse/<KEY> npx playwright test course/lessons/52-02-from-ticket-to-test-plan-to-pr --project=chromium
npx playwright show-report
python3 course/tools/verify-lesson.py course/lessons/52-02-from-ticket-to-test-plan-to-pr
```

Real results on 2026-12-12 (without `ORDERLY_TICKET_URL`): `2 passed (1.8s)`; a `--reporter=json` run showed
each test's annotations as `[{ type: 'issue', description: 'set ORDERLY_TICKET_URL', ... }]`; `verify-lesson.py`
printed `VERIFY PASS`. The first command with a real ticket link, the report, the Jira story and the pull request
were not made here (no Jira site or GitHub repository in this session).

## What the person does (now that Jira and GitHub exist, 2026-12-13)

No workflow: the chain is a recorded session. With 52.1's servers connected: (1) create the story from `story.md`
in Jira and note its key; (2) ask the agent to read the story through the Atlassian server and write the scenario
list; (3) approve or reject each row in `scenarios.md` yourself; (4) let the agent write the tests for the approved
rows; (5) run them with the real link:
`ORDERLY_TICKET_URL=<JIRA_BASE_URL>/browse/<KEY> npx playwright test course/lessons/52-02-from-ticket-to-test-plan-to-pr --project=chromium`;
(6) for the pull request, switch the GitHub server out of read-only (remove `X-MCP-Readonly` and give the token
Pull requests: write) and let the agent open a draft PR with `pr-description.md`, which links the ticket; (7) the
existing CI (`.github/workflows/ci.yml`) runs on that PR. Real result: TODO: record the session.

## Deliberate failure

None.

## VERIFY

- Resolved: names and behaviour from the running app (own Orderly on port 4174, 2026-12-12, manager): heading
  "Customers", button "Export CSV", searchbox "Search customers", text "Showing 1 to 10 of 60 customers", and
  "Showing 1 to 6 of 6 customers" after searching "Avery". The file is `customers.csv`, header
  `id,name,email,phone,company,country,status,tier,createdAt`, CRLF line ends, every matching row with no paging
  (`server/CONTRACT-NOTES.md`, and a real download).
- Resolved: `annotation: { type: 'issue', description }` on `test.describe` per
  https://playwright.dev/docs/test-annotations; `page.waitForEvent('download')`, `suggestedFilename()`,
  `download.path()` per https://playwright.dev/docs/downloads.
- Open: the ticket link. No Jira site exists in this session, so the link comes from `ORDERLY_TICKET_URL`, set on
  recording day to the real story; the key is not invented here. The story is created from `story.md`.
- Open: the whole live chain (the agent reading the story through the Atlassian MCP server, writing
  `scenarios.md`, the person's approval, the tests, opening the draft pull request through the GitHub MCP server,
  the CI run and the annotation in the HTML report) needs the accounts from 52.1 and is recorded by a person.
