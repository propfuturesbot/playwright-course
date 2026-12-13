# Pull request text (the agent drafts it, a person edits it)

**Title:** Tests for the customers CSV export

Story: <Jira link, from ORDERLY_TICKET_URL>

- Adds `customers-export.spec.ts` for the approved scenarios
  CSV-01 and CSV-02 in `scenarios.md`.
- CSV-03 was not approved and has no test.
- Each test carries an `issue` annotation with the story link,
  so the HTML report links back to the ticket.
- Run: the pull request's CI run (`ci.yml`), both passed.

Draft pull request. A person reviews and merges.
