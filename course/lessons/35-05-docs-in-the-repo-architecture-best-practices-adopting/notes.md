# 35.5 Docs in the repo: ARCHITECTURE, BEST-PRACTICES, ADOPTING

- **Type:** demo
- **Code:** `docs/ARCHITECTURE.md`, `docs/BEST-PRACTICES.md`, `docs/ADOPTING.md`, `doc-paths.ts`, `docs-check.spec.ts`, `docs-check.yml`
- **Playwright:** 1.66.0

## What it demonstrates

Three short documents that live beside the code: `ARCHITECTURE.md` (the layers, each with a real example file,
and the "where does X go" table), `BEST-PRACTICES.md` (each rule with a bad and a good example; the good ones
are copied from real files of lessons 35.1 and 35.2) and `ADOPTING.md` (the steps a new team or engineer
follows). Because a doc that names a deleted file is the first sign of a stale doc, `docs-check.spec.ts` reads
every backticked path in the three files and fails when one does not exist; it needs no browser and runs in
milliseconds. `docs-check.yml` runs it on every pull request.

## Commands on camera

```sh
npx playwright test docs-check.spec.ts
```

Real result on 2026-12-12, run by `python3 course/tools/verify-lesson.py` (chromium project, fresh Orderly):

```text
Running 3 tests using 3 workers

  ✓  1 [chromium] › …/docs-check.spec.ts:14:3 › every file named in ADOPTING.md exists (3ms)
  ✓  2 [chromium] › …/docs-check.spec.ts:14:3 › every file named in ARCHITECTURE.md exists (2ms)
  ✓  3 [chromium] › …/docs-check.spec.ts:14:3 › every file named in BEST-PRACTICES.md exists (3ms)

  3 passed (676ms)

VERIFY PASS
```

`docs-check.yml` was syntax-checked locally only (parsed as YAML with Ruby's `YAML.load_file`); it has not run on
GitHub.

## Deliberate failure

A doc that names a file that is not there. Edit `docs/ADOPTING.md` (do not commit it), then run the command above.

- old text: `` `course/lessons/35-03-pre-commit-and-pull-request-checks/hooks/pre-commit`. ``
- new text: `` `course/lessons/35-03-pre-commit-and-pull-request-checks/hooks/pre-commit.sh`. ``

Real output on 2026-12-12 (chromium, `--reporter=list`):

```text
  ✓  2 [chromium] › …/docs-check.spec.ts:14:3 › every file named in BEST-PRACTICES.md exists (2ms)
  ✓  1 [chromium] › …/docs-check.spec.ts:14:3 › every file named in ARCHITECTURE.md exists (3ms)
  ✘  3 [chromium] › …/docs-check.spec.ts:14:3 › every file named in ADOPTING.md exists (3ms)

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  - 1
    + Received  + 3

    - Array []
    + Array [
    +   "course/lessons/35-03-pre-commit-and-pull-request-checks/hooks/pre-commit.sh",
    + ]

  1 failed
  2 passed (657ms)
```

## VERIFY

- Resolved: every path the three docs name exists today (the passing run lists 3 tests, one per doc, and each
  checks that it found at least one path).
- Resolved: the good examples in `BEST-PRACTICES.md` are copied from `customers.spec.ts` (35.2) and
  `customer-search.spec.ts` (35.1) of this section; the bad examples are the exact edits of their Deliberate
  failure sections.
- Resolved: the checker treats a backticked word as a path when it contains a slash or ends in `.ts`, `.mjs`,
  `.json`, `.yml` or `.md`, and accepts it relative to the doc or to the repo root.
- Open: the outline's source docs (mobilewright-course `docs/ARCHITECTURE.md` and `docs/BEST-PRACTICES.md`) are
  not in this repo and were not read; the three files here were written from this course's own framework.
- Open: the rendered docs on the course repo's GitHub page and the CI docs check red then green on a real pull
  request need the files copied to the repo root `docs/` and `.github/workflows/` (a person's decision), then
  recording.
