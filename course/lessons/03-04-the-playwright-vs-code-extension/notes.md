# 3.4 The Playwright VS Code extension

- **Type:** demo
- **Code:** `sign-in.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Running and debugging one test from VS Code instead of the terminal. After installing the official Microsoft
"Playwright" extension, `sign-in.spec.ts` appears in the Testing sidebar; the play icon runs it, `Show Browser`
opens a headed browser beside the code, a breakpoint on the "Sign in" click with `Debug Test` stops there, and a
failing assertion shows its error message with the call log inline in the editor. The test signs in on Orderly's
real sign-in form and checks the dashboard: short enough to step through line by line.

## Commands on camera

The terminal stays the truth for CI, so the same test also runs from the command line:

```sh
npx playwright test course/lessons/03-04-the-playwright-vs-code-extension
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/03-04-the-playwright-vs-code-extension/sign-in.spec.ts:5:1 › sign in and land on the dashboard (190ms)

  1 passed (932ms)

VERIFY PASS
```

## Deliberate failure

A typo in the heading name, so the editor shows the inline error. Edit `sign-in.spec.ts` (do not commit it):

- old text: `    page.getByRole('heading', { name: 'Dashboard' }),`
- new text: `    page.getByRole('heading', { name: 'Dashbord' }),`

Real output on 2026-12-12 (run on a copy of the file in the same folder, then deleted), first lines:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('heading', { name: 'Dashbord' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByRole('heading', { name: 'Dashbord' }) with timeout 5000ms
      - waiting for getByRole('heading', { name: 'Dashbord' })
```

## VERIFY

- Resolved: names from the running app (accessibility snapshot, 2026-12-12): heading "Sign in", textboxes
  "Email" and "Password", button "Sign in" (disabled until both fields are filled), heading "Dashboard"; sign-in
  goes to `/dashboard`. `toHaveURL('/dashboard')` works because the repo config sets `baseURL`.
- Resolved: research/01 (best practices): debug locally with the VS Code extension or `--debug`; the
  getting-started-vscode page is the outline's source for `Show Browser` and the Testing sidebar.
- Open: everything in VS Code is done by a person on camera. TODO(recording): installing the extension
  (publisher Microsoft), the Testing sidebar and its project checkboxes, the play icon, `Show Browser`, a
  breakpoint with `Debug Test`, the inline error from the deliberate failure, and a locator highlighted in the
  browser when its line is clicked. Check each label against the installed extension version on recording day.
