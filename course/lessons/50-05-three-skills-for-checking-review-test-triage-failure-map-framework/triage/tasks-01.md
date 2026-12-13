# Triage: TASKS-01 a dragged card stays in Done

- Error: `reviewed.spec.ts:15`, `expect(...status()).toBe(200)`,
  received `500`.
- Request: `POST /api/tasks/reorder` answered 500.
- Repeated alone 5 times: the same failure every time, so not
  flaky.
- Orderly answered, so not the environment.
- Class: app bug (the save is refused). Confidence: medium. The
  500 came from this run only; check the server log or call the
  endpoint by hand before filing.
- Next step: call `POST /api/tasks/reorder` with the same body
  through the API and file the bug if it answers 500.

Note for the video: this red run was made on purpose, by routing
the save to a 500 inside a copy of the test.
