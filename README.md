# Playwright course repository

The code for a course on Playwright Test with TypeScript: the app under test, the lesson code that appears on
screen, and the tooling that keeps both honest. Everything shown in a lecture is a file in this repository that
type-checks, lints and passes.

Target: `@playwright/test` 1.66.0 on Node.js 22 or newer.

## Quick start

```sh
npm ci                                  # tools for the tests
npm ci --prefix app                     # Orderly, the app under test
npx playwright install chromium         # the browser, once
npx playwright test                     # starts Orderly by itself, runs the tests
npx playwright show-report              # opens the HTML report
```

`npx playwright test` starts Orderly on <http://localhost:4100> with an in-memory database and stops it afterwards.
If Orderly is already running on that port (`npm run app`), the run reuses it.

## Scripts

| Command | What it does |
|---|---|
| `npm test` | All tests on Chromium (`npx playwright test`) |
| `npm run test:lessons` | Only the lesson code in `course/lessons/` |
| `npm run test:external` | Only the tests tagged `@external`, which need the public internet |
| `npm run typecheck` | `tsc --noEmit` over the config, `tests/`, `src/` and `course/lessons/` |
| `npm run lint` | ESLint with typescript-eslint and eslint-plugin-playwright |
| `npm run lint:lessons` | Checks every lesson folder against `course/LESSON-FORMAT.md` |
| `npm run check` | `typecheck`, `lint` and `lint:lessons` together |
| `npm run report` | Opens the last HTML report |
| `npm run app` | Starts Orderly on port 4100 and keeps it running |

Firefox and WebKit are configured as projects but are not part of the default run. Install them with
`npx playwright install firefox webkit`, then run `npx playwright test --project=firefox`.

## Layout

| Path | Content |
|---|---|
| `app/` | Orderly, the app under test. Its own README explains how it runs |
| `course/lessons/SS-LL-slug/` | One folder per lecture that shows code: spec files and `notes.md` |
| `course/lessons/_shared/` | Small helpers that lessons may import |
| `course/LESSON-FORMAT.md` | The rules for lesson folders |
| `course/tools/check-lessons.mjs` | The checker behind `npm run lint:lessons` |
| `tests/` | The framework's own test suite (added later in the course) |
| `playwright.config.ts` | One config for `tests/` and `course/lessons/` |
| `docs/VERIFIED.md` | Log of the real runs that lectures rely on |
| `docs/CODE-ON-SCREEN-RULES.md` | The rules for anything shown on screen |
| `outline/`, `OUTLINE.md`, `research/` | The course outline and the research behind it |
| `.github/workflows/ci.yml` | The CI workflow |
| `.claude/skills/impeccable/` | The Impeccable design skill (Apache 2.0, licence in that folder), used to design Orderly's UI with an AI agent |

## Test data

Orderly's sign-in accounts (`admin@orderly.test` and the others, password `orderly123`) are public test data.
They are printed on the app's own sign-in page and listed in `app/README.md`. All names, companies and emails in
the seed data are invented. Nothing in this repository is a secret.
