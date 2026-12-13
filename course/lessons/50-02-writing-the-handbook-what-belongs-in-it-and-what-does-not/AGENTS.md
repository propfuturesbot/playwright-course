# Orderly Playwright course: rules for coding agents

## 1. What this repo is

A Playwright Test course in TypeScript (Playwright 1.66.0) and
the app it tests, Orderly, in `app/`. Lesson code lives in
`course/lessons/<SS-LL-slug>/`. Every file there is shown on
screen in a video, so it must run.

## 2. Commands

| Command | What it does |
|---|---|
| `npm run check` | typecheck, lint, lesson checker |
| `npm run lint:lessons` | lesson checker only |
| `npm run test:lessons` | every lesson test on chromium |
| `npm run app` | Orderly on port 4100, by hand |
| `python3 course/tools/verify-lesson.py <folder>` | one lesson: tests, checker, typecheck |

`playwright.config.ts` starts Orderly for each run. Only one run
may hold port 4100: always use `course/tools/verify-lesson.py`.

## 3. Layers

| Folder | Holds | Must not |
|---|---|---|
| `app/` | Orderly, the app under test | be edited by an agent |
| `course/lessons/_shared/` | sign-in and workspace helpers | contain tests of a lecture |
| `course/lessons/<SS-LL-slug>/` | one lecture: `notes.md` and code | import from another lecture |
| `course/tools/` | the lesson checker and verifier | be changed to make a lesson pass |

## 4. Rules

1. Lines are 68 characters or fewer (`npm run lint:lessons`).
2. No `waitForTimeout`, `.only`, `page.$` or `.type(` (same check).
3. Locators: `getByRole` first, then label, then test id. Names
   come from the running page or `app/web/TESTIDS.md`.
4. Web-first assertions only: `await expect(locator)...`.
5. Each test signs in with `course/lessons/_shared/sign-in.ts`
   in a fresh workspace from `course/lessons/_shared/workspace.ts`.
   Never the shared demo users for a test that changes data.
6. When the app is wrong, the test stays red. Do not bend an
   assertion to match a bug; report it.
7. Never commit, push or open a pull request. A person does that.

## 5. Facts that are easy to get wrong

- The seed day is pinned to 2026-01-15 in `playwright.config.ts`.
- A viewer sees "Delete customer" but the API answers 403.
- "Sign in" stays disabled until Email and Password are filled.
- MCP refs such as `e5` never go into a test file.

## 6. Definition of done

- `python3 course/tools/verify-lesson.py <folder>` prints
  `VERIFY PASS`.
- `notes.md` has the real result and the date under
  "Commands on camera".
- A short report: files changed, commands run, results, open
  questions. No commit.
