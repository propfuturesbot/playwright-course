# 20.1 `storageState`: log in once, reuse everywhere

- **Type:** demo
- **Code:** `storage-state.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The first test signs in through Orderly's form once and saves the context's state with
`page.context().storageState({ path })` to `playwright/.auth/signed-in.json` (git-ignored). It reads the file
back and prints the cookie names: `orderly_session`. The next two tests set `test.use({ storageState: authFile })`,
so every new context they get starts signed in: `/dashboard` and `/customers` open with no login form. The file
runs in order (`mode: 'serial'`) so the save comes first; lecture 20.2 moves the save into a setup project.

## Commands on camera

```sh
npx playwright test
```

(generated recording config). Real result on 2026-12-13, video on and slowMo 500:

```text
Running 3 tests using 1 worker

saved cookies: orderly_session
  ✓  1 [chromium] › storage-state.spec.ts:14:1 › log in once and save the state (2.2s)
  ✓  2 [chromium] › storage-state.spec.ts:32:3 › every new context starts signed in › the dashboard, no login form (707ms)
  ✓  3 [chromium] › storage-state.spec.ts:39:3 › every new context starts signed in › the customers page too (748ms)

  3 passed (4.0s)
```

Also passes with the course config (`--project=chromium`) and with `playwright/.auth` missing (the folder is
created by the save).

## Deliberate failure

None.

## VERIFY

- Resolved: `browserContext.storageState({ path })`, the `storageState` use option, `playwright/.auth` kept out of
  git, and "cookies, local storage, IndexedDB" (https://playwright.dev/docs/auth). Orderly's session cookie is
  `orderly_session` (the run prints it).
- Open: none.
