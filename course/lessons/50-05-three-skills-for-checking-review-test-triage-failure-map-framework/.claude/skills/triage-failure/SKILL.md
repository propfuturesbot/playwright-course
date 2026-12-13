---
name: triage-failure
description: Classify one failed Playwright test as app bug, test bug, flaky or environment, with evidence. Use when a run is red. Read-only, never edits.
---

# Triage a failure

1. Collect evidence before any opinion: the error and its
   `file:line` from the list reporter, the HTML report
   (`npm run report`), and the trace when there is one
   (`npx playwright show-trace <file>`).
2. Run the one test again, alone. Then
   `npx playwright test <file> --repeat-each=5`. Same failure
   each time: not flaky.
3. Read the failing request and response in the trace or the
   error. A 4xx or 5xx from Orderly's `/api` points at the app
   or at the test's data; a refused connection points at the
   environment.
4. Classify: app bug, test bug, flaky, environment. Say your
   confidence (high, medium, low) and the evidence for it.
5. Next step: one sentence. Never "raise the timeout" first: a
   longer timeout hides a slow app and a wrong wait alike.
6. Write the note to `triage/<test>.md`. Do not edit tests.
