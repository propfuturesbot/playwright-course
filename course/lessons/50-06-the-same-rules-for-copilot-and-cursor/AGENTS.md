# Rules for every coding agent in this repo

This file is the one handbook. Copilot and Cursor read it
directly; their own rule files only point here.

## Commands

- `npm run check`: typecheck, lint and the lesson checker.
- `python3 course/tools/verify-lesson.py <folder>`: one lesson.

## Rules for tests

1. Lines are 68 characters or fewer.
2. No `waitForTimeout`, `.only`, `page.$` or `.type(`.
3. `getByRole` first; names from the running page or
   `app/web/TESTIDS.md`.
4. Web-first assertions: `await expect(locator)...`.
5. A fresh workspace from `course/lessons/_shared/workspace.ts`
   and sign-in from `course/lessons/_shared/sign-in.ts`.
6. Never edit `app/`. Never commit or push.
