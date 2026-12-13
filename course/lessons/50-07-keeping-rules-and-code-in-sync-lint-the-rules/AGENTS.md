# Rules for coding agents (short version for this lecture)

## Commands

- `npm run check`: typecheck, lint and the lesson checker.
- `npm run test:lessons`: every lesson test.
- `python3 course/tools/verify-lesson.py <folder>`: one lesson.

## Where things are

- The app under test: `app/`. Do not edit it.
- Shared helpers: `course/lessons/_shared/sign-in.ts` and
  `course/lessons/_shared/workspace.ts`.
- Test ids: `app/web/TESTIDS.md`.
- The lesson format: `course/LESSON-FORMAT.md`.
