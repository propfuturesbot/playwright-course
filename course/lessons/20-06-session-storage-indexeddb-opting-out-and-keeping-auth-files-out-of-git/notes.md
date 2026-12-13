# 20.6 Session storage, IndexedDB, opting out, and keeping auth files out of git

- **Type:** demo
- **Code:** `session-storage.spec.ts`, `auth.setup.ts`, `opt-out.config.ts`, `signed-in.test.ts`, `login-page.test.ts`, `.gitignore`
- **Playwright:** 1.66.0

## What it demonstrates

Where saved state is incomplete, unwanted or dangerous. Orderly's store keeps the receipt of a paid checkout in
session storage (`orderly.lastOrder`). `session-storage.spec.ts` pays for a notebook with the test card, proves
that `storageState()` does not contain the receipt, saves session storage with `page.evaluate`, and restores it in
a new context with `context.addInitScript` before any page script runs: the receipt is back. A fresh page without
the script shows only "Your payment went through." Under `opt-out.config.ts` every test starts signed in, except
`login-page.test.ts`, which opts out with `test.use({ storageState: { cookies: [], origins: [] } })` and lands on
the sign-in page. The state file lives in `playwright/.auth/`, which the repository's `.gitignore` already lists.

## Commands on camera

```sh
npx playwright test session-storage.spec.ts
npx playwright test -c course/lessons/20-06-session-storage-indexeddb-opting-out-and-keeping-auth-files-out-of-git/opt-out.config.ts
git status
```

Real results on 2026-12-12, chromium:

- `python3 course/tools/verify-lesson.py` (runs `session-storage.spec.ts`): `1 passed (1.1s)`, VERIFY PASS.
- The opt-out config (run while holding the port-4100 lock): `3 passed (1.0s)`: `authenticate`,
  `everyone else starts signed in`, `the login page asks for credentials`.
- `git status` was not run here (agents may not run git). TODO(recording): `git status` after a run, with
  `playwright/.auth/` not listed.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/auth via research/01-playwright-docs.md: session storage is not persisted by
  Playwright; save with `page.evaluate(() => JSON.stringify(sessionStorage))`, restore with
  `context.addInitScript(storage => {...}, sessionStorage)`; opt out with
  `test.use({ storageState: { cookies: [], origins: [] } })`; IndexedDB is included only with
  `storageState({ path, indexedDB: true })`; state files belong in `playwright/.auth` in `.gitignore`, and "We
  strongly discourage checking them into private or public repositories"; expired state must be deleted (or written
  under `outputDir`).
- Resolved: `.gitignore` line `playwright/.auth/` is present (read 2026-12-12).
- Resolved: from the running app: store product page button "Add to cart", checkout labels "Full name",
  "Email for the receipt", "Street address", "City", "Postcode", "Card number", "Expiry (MM/YY)",
  "Security code (CVC)", button "Pay $4.50"; the receipt text "Paid $4.50 with the test card ending 4242 ..." and
  "Your payment went through." without the receipt; `4242 4242 4242 4242` is Orderly's own test card.
- Open: Orderly stores nothing in IndexedDB, so `indexedDB: true` can only be named, not shown working.
- Open: the outline says a "preference" in session storage; the real thing Orderly keeps there is the order
  receipt. Narrate it as the receipt.
- Resolved (2026-12-13): the product page now lists related products, each with its own "Add to cart"; the
  test clicks the button inside the product's region "Notebook A5".
- Resolved (2026-12-13): the session-storage test buys in its own fresh workspace (signed in, the store sells
  from the caller's workspace), so its order and customer do not change the shared demo data.
