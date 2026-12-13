# 51.5 Agent-run triage of a red CI run, from traces

- **Type:** demo
- **Code:** `night-run.spec.ts`, `triage.config.ts`, `night-run.yml`, `triage-note.md`
- **Playwright:** 1.66.0

## What it demonstrates

A red night run of a small suite against Orderly's buggy build (`x-orderly-build: buggy`, set by the `buggy` project
in `triage.config.ts`, with `trace: 'on'`), and an agent's triage of it from the report and the traces, read as text
with `npx playwright trace`. The suite has two tests that meet planted defects (an order total, a viewer delete), one
stale test (it still expects the old toast "Customer created"; it runs only with `TRIAGE_DEMO=1`, so the course suite
stays green), and one passing test. On the normal build all of it passes.

`night-run.yml` and `.github/workflows/lesson-51-5-night-run.yml` are identical; only `workflow_dispatch`. The
report and `test-results/` (traces) are uploaded as the artifact `night-run`.

## Commands on camera

```sh
gh workflow run lesson-51-5-night-run.yml
gh run download <run> -n night-run -D night-run
npx playwright trace open night-run/test-results/<test>/trace.zip
npx playwright trace actions
npx playwright trace errors
```

Real results on 2026-12-13:

- Run 49135887661 failed as planned but uploaded nothing: the report and traces were written next to the repository
  root, not the lesson folder. Fixed with `outputDir` and the html reporter's `outputFolder` in `triage.config.ts`.
- Run 49136080991 (failure, by design): `3 failed`, `1 passed (8.6s)`. Artifact `night-run`, 1.6 MB.
- The agent session (Claude Code 2.1.332, `claude -p`, model `claude-sonnet-5-5`, in a scratch clone with the
  course handbook from 50.2 and the `triage-failure` skill from 50.5; tools: read, write, `npx playwright trace`;
  session `009b89e2-0c7c-41ba-800e-0362a470843b`, 22 turns, 47.6 s, 0.199 USD) wrote `triage-note.md`, copied
  here unchanged: two app bugs (total ignores quantity: 450 instead of 1350; a viewer DELETE answered 200 instead
  of 403), one test bug (the toast said "Customer saved" 12 times while the test waited for "Customer created"),
  and the fourth test passed. It could not re-run tests, so it named the `--repeat-each=5` command for each.
  The figures are in `../51-07-cost-and-speed-measured-on-real-sessions/FIGURES.md`.

Local on 2026-12-13: `TRIAGE_DEMO=1 npx playwright test -c .../triage.config.ts`: `3 failed`, `1 passed`; with the
course config on the normal build: `3 passed`, `1 skipped`.

## Deliberate failure

The run itself: the buggy build plus the stale test.

## VERIFY

- Resolved: `npx playwright trace` subcommands (`open`, `actions`, `errors`, `requests`) on 1.66.0, as used in 48.4
  and by the agent.
- Resolved: the note is the agent's real output; read it before presenting it as a verdict (it is a draft for a
  person, which is the point of the lecture).
