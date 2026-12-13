# 36.5 The `github` reporter and its matrix caveat

- **Type:** demo
- **Code:** `github.config.ts`, `login.spec.ts`, `single-job.yml`, `matrix.yml`
- **Playwright:** 1.66.0

## What it demonstrates

`github.config.ts` uses `reporter: process.env.CI ? 'github' : 'list'`: on a GitHub runner (where `CI` is set) each
failure becomes a workflow command that GitHub shows as an annotation next to the failing line of the pull
request; on a laptop the list reporter prints as usual. `single-job.yml` runs it once. `matrix.yml` runs the same
suite as two jobs (chromium and webkit); a failure in both would be annotated twice, which the docs say "will
multiply and obscure the GitHub file view", so the matrix jobs override the reporter with `--reporter=list`.

## Commands on camera

```sh
npx playwright test -c course/lessons/36-05-the-github-reporter-and-its-matrix-caveat/github.config.ts
CI=1 npx playwright test -c course/lessons/36-05-the-github-reporter-and-its-matrix-caveat/github.config.ts
```

Real results on 2026-12-12 (fresh Orderly each run). Locally, the list reporter:

```text
Running 4 tests using 2 workers

  ✓  2 [chromium] › …/login.spec.ts:3:1 › the demo admin signs in (235ms)
  ✓  3 [chromium] › …/login.spec.ts:14:1 › a wrong password shows the inline error (221ms)
  ✓  1 [webkit] › …/login.spec.ts:3:1 › the demo admin signs in (551ms)
  ✓  4 [webkit] › …/login.spec.ts:14:1 › a wrong password shows the inline error (247ms)

  4 passed (1.6s)
```

With `CI=1`, the `github` reporter (dots, then a summary as a workflow `::notice`):

```text
Running 4 tests using 2 workers
····
  4 passed (1.4s)
::notice title=🎭 Playwright Run Summary::  4 passed (1.4s)
```

`python3 course/tools/verify-lesson.py course/lessons/36-05-the-github-reporter-and-its-matrix-caveat` on 2026-12-12 (repository config, chromium):
`2 passed (983ms)`, then `VERIFY PASS`.

## Deliberate failure

The login message changed. Edit `login.spec.ts` (do not commit it), run the `CI=1` command:

- old text: `    'Wrong email or password.',`
- new text: `    'Wrong password.',`

Real output on 2026-12-12, on a temporary copy of the spec (`broken.test.ts`), shortened with `…`. Each failure
becomes one `::error` line with the file, `line=22,col=41` and the message; GitHub turns these into annotations.
The same failure in two browsers already gives two annotations on the same line, which is what a matrix multiplies:

```text
Running 4 tests using 2 workers
··F
::error file=…/broken.test.ts,title=[chromium] › …/broken.test.ts%3A14%3A1 › a wrong password shows the inline error,line=22,col=41::  1) [chromium] › …%0A    Error: expect(locator).toHaveText(expected) failed%0A%0A    Locator:  getByRole('alert')%0A    Expected: "Wrong password."%0A    Received: "Wrong email or password."…
F
::error file=…/broken.test.ts,title=[webkit] › …/broken.test.ts%3A14%3A1 › a wrong password shows the inline error,line=22,col=41::  2) [webkit] › …
…
  2 failed
    [chromium] › …/broken.test.ts:14:1 › a wrong password shows the inline error 
    [webkit] › …/broken.test.ts:14:1 › a wrong password shows the inline error 
  2 passed (6.4s)
::notice title=🎭 Playwright Run Summary::  2 failed%0A …
```

One matrix job, as `matrix.yml` runs it (`--project=chromium --reporter=list`): no `::error` line, the plain list
output with `Expected: "Wrong password."` / `Received: "Wrong email or password."`, `1 failed`, `1 passed (6.0s)`.

## VERIFY

- Resolved: the `github` reporter text, the `process.env.CI ? 'github' : ...` idiom and the matrix warning ("it is
  not recommended to use this annotation type if running your tests with a matrix strategy as the stack trace
  failures will multiply and obscure the GitHub file view") are from https://playwright.dev/docs/test-reporters
  (docs source read 2026-12-12).
- Resolved (interview question 3): with no reporter set, CI's default is `dot` and local is `list`
  (research/01, Reporters).
- Resolved: `--reporter` on the CLI replaces the configured reporter (`npx playwright test --help`, 1.66.0), and
  the run above shows the list output with `CI=1`.
- Resolved: `strategy.fail-fast` and `matrix` keys follow the matrix pattern in research/04 section 8; the
  `-c course/lessons/36-05-*/...` glob is expanded by the runner's bash shell (one matching folder). Both files
  parsed with Ruby's YAML loader.
- Resolved: Firefox does not launch on this Mac ("Could not find profile folder", a local sandbox problem, checked
  with a bare `firefox.launch()`), so the second browser is WebKit.
- Open: the real pull request file view with one annotation, and the matrix run with the doubled annotations
  (that needs a matrix branch that still uses the `github` reporter). Not run here. TODO(recording).

## Real run on GitHub Actions

- Real runs (2026-12-13, both started by hand with the deliberate failure applied by `sed` in the job): https://github.com/propfuturesbot/playwright-course/actions/runs/49126793180 (`lesson-36-5-github-reporter.yml`, one job, github reporter): failure; annotations: one error per browser (webkit, chromium) pointing at `login.spec.ts#L22`, plus the "Playwright Run Summary" notice. https://github.com/propfuturesbot/playwright-course/actions/runs/49126795188 (`lesson-36-5-matrix.yml`, two jobs with `--reporter=list`): both jobs red, annotations only "Process completed with exit code 1."; each job's list output has Expected "Wrong password." / Received "Wrong email or password." Output in `ci-log.txt` / `ci-matrix.txt`. Recorded by `course/video/captures/36-05`. The pull request file view is not recorded (no pull request was opened).
