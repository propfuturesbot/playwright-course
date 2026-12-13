# 20.7 A second factor: TOTP on Orderly, and passkeys in brief

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it is where the missing
feature is listed ("Later slices": "TOTP second factor"); it is not code for this lecture.

## What it demonstrates

Planned: a setup test that signs in to an Orderly account protected by a time-based code, generates the code from
the account's documented test secret, submits it and saves the storage state, so dependent tests never see the
prompt. Then a short overview of passkeys with `browserContext.credentials` (`create()`, `install()`, `get()`).

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly has no second factor today. The server routes (`app/server/src/routes/auth.ts`) have no TOTP
  step, the web app has no code prompt, and `app/SPEC.md` lists "TOTP second factor" under later slices. The
  outline's own VERIFY says "Orderly's TOTP flow and test secret are planned, not built."
- Resolved: research/01-playwright-docs.md lists `browserContext.credentials` with `create()`, `install()` and
  `get()` (1.61) and the `credentials` storage-state option (1.62). The Credentials API page was not read.
- Open (blocking): build Orderly's TOTP flow with a documented test secret.
- Open (blocking): pick a TOTP library, check its current docs, and add it as a dev dependency (an owner decision:
  lessons may not change `package.json`). Alternatively compute the code with `node:crypto` (RFC 6238) in a helper.
- Open: read https://playwright.dev/docs/api/class-credentials before scripting the passkey overview.
