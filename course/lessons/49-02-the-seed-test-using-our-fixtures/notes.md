# 49.2 The seed test, using our fixtures

- **Type:** demo
- **Code:** `generated-seed.spec.ts`, `fixtures.ts`, `seed.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`generated-seed.spec.ts` is the seed `init-agents` writes (copied from the real 1.66.0 output): an empty test on
plain `@playwright/test`. `seed.spec.ts` is ours: it imports `test` from `fixtures.ts`, where a `users` fixture
creates a fresh seeded workspace and the built-in `page` fixture is overridden to start signed in as that
workspace's manager. So the planner, which runs the seed first, and the generator, which copies it, both start
where every course test starts. The seed lands on the Orderly dashboard.

## Commands on camera

```sh
npx playwright test course/lessons/49-02-the-seed-test-using-our-fixtures/seed.spec.ts
npx playwright test --ui
python3 course/tools/verify-lesson.py course/lessons/49-02-the-seed-test-using-our-fixtures
```

Real result on 2026-12-12 (Playwright 1.66.0, chromium, fresh Orderly on port 4100): `2 passed (927ms)`, then the lesson checker and the typecheck: `VERIFY PASS`.

```text
  ✓  [chromium] › generated-seed.spec.ts:4:3 › Test group › seed
  ✓  [chromium] › seed.spec.ts:7:3 › Test group › seed
  2 passed (927ms)
VERIFY PASS
```

UI mode was not opened here (it needs a person). TODO(recording): the seed in UI mode.

## Deliberate failure

None.

## VERIFY

- Resolved: the docs (https://playwright.dev/docs/test-agents, research/01 section 6) say the planner runs the
  seed test "to execute global setup, project dependencies, fixtures and hooks" and uses it as the example for
  generated tests; the docs' own seed example imports `test` from `./fixtures`.
- Resolved: overriding the built-in `page` fixture and adding a fixture with `test.extend` are on
  https://playwright.dev/docs/test-fixtures. Workspace and sign-in use `course/lessons/_shared` helpers
  (`POST /api/test/workspaces`, `POST /api/auth/login`).
- Resolved: heading "Dashboard" from the running app's accessibility snapshot.
- Open: the import path. The framework part of the course has no fixtures module in the repo yet, so this seed
  imports `./fixtures` from this folder. Switch it to the framework's fixtures once that part exists, and keep the
  fixture names the framework uses.
- Open: the seed must be named in the agent prompts and plans (`**Seed:**` line); 49.3 does that.
