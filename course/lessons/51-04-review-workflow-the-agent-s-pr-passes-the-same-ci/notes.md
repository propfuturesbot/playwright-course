# 51.4 Review workflow: the agent's PR passes the same CI

- **Type:** demo
- **Code:** `.github/workflows/ci.yml`, `review-findings.md`, `pages/date-picker.ts`, `date-picker.spec.ts`, `fixtures.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The agent's branch (the work of 51.1 and 51.2) goes through review in three steps: the `review-test` pass, the
pipeline, then a person. `review-findings.md` is the review of that branch: the machine checks are green, and the
question a machine cannot answer ("could this pass when the feature is broken?") finds a real gap: 51.2's
`DatePicker.pick()` only moves forward. This folder holds the fixed page object (it works out how many months to
move, in either direction) and a second proving test for an earlier month. The pull request then meets exactly
the gates every human change meets: the repository's own `.github/workflows/ci.yml` (Orderly's API tests,
`npm run check`, then `npx playwright test`). There is no special lane for agent code.

## Commands on camera

```sh
npx playwright test course/lessons/51-04-review-workflow-the-agent-s-pr-passes-the-same-ci --project=chromium
python3 course/tools/verify-lesson.py course/lessons/51-04-review-workflow-the-agent-s-pr-passes-the-same-ci
```

Real results on 2026-12-12: the first command printed `2 passed (1.1s)`; `verify-lesson.py` printed `VERIFY
PASS`. The GitHub pull request, its checks and the Actions run were not made here (TODO(recording)).

## Deliberate failure

The review finding, shown red. Copy 51.2's `pages/date-picker.ts` over this folder's version (do not commit it),
then run `npx playwright test course/lessons/51-04-review-workflow-the-agent-s-pr-passes-the-same-ci -g "earlier
month"`. Real output on 2026-12-12 (paths shortened):

```text
  1) [chromium] › course/lessons/51-04-review-workflow-the-agent-s-pr-passes-the-same-ci/date-picker.spec.ts:18:1 › picks a date in an earlier month

    Test timeout of 30000ms exceeded.

    Error: locator.click: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByRole('dialog', { name: 'Choose date' }).getByRole('grid').getByRole('button', { name: 'Monday, November 3, 2025' })
```

## VERIFY

- Resolved: the gates are the real `.github/workflows/ci.yml` of this repository (checkout, setup-node, `npm ci`,
  Orderly's `npm ci` and build, Orderly's `npm test`, Chromium install, `npm run check`, `npx playwright test`,
  report upload), adapted from https://playwright.dev/docs/ci-intro.
- Resolved: the month label is the grid's accessible name through `aria-labelledby` (`DatePicker.tsx`), checked
  with `toHaveAccessibleName` (https://playwright.dev/docs/test-assertions).
- Resolved: finding 3 is true: `GET /api/audit` entries carry `id, at, userId, method, path, status` only.
- Open: the pull request on GitHub with its checks red then green, the Actions run with each gate, and the
  `review-test` skill session (section 50) producing these findings are recorded by a person. The gate names on
  screen are the step names in `ci.yml` as they are on recording day; the CI part of the course (36.x) may
  change them.
- Open: `fixtures.ts` and `pages/date-picker.ts` stand in for the framework's files until that part exists.
