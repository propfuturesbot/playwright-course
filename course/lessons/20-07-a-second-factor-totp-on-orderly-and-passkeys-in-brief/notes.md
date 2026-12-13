# 20.7 A second factor: TOTP on Orderly, and passkeys in brief

- **Type:** demo
- **Code:** `totp.setup.ts`, `totp.ts`, `totp.config.ts`, `dashboard.test.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's demo user `totp@orderly.test` (password `orderly123`) has a TOTP second factor. After the password, the
sign-in page asks for an "Authentication code" and a "Verify" click. The account's test secret
`ORDERLYTOTPDEMOSECRETFORTESTS234` is public test data in `app/README.md`. `totp.ts` computes the code with
`node:crypto` only (RFC 6238: HMAC-SHA-1 over the 30-second step, 6 digits), the same code an authenticator app
shows. `totp.setup.ts` is a setup test: it signs in, types the generated code, waits for the dashboard and saves the
storage state to `playwright/.auth/totp.json`; it reads the secret from `ORDERLY_TOTP_SECRET` and falls back to the
public one. `totp.config.ts` runs `setup` first and gives the `chromium` project the saved state, so
`dashboard.test.ts` starts signed in and never sees the code prompt. Passkeys are only mentioned:
`browserContext.credentials` (`create()`, `install()`, `get()`) is the subject of 25.3.

The tests are named `*.test.ts` / `*.setup.ts` on purpose: the root config collects only `*.spec.ts`.

## Commands on camera

```sh
npx playwright test -c course/lessons/20-07-a-second-factor-totp-on-orderly-and-passkeys-in-brief/totp.config.ts
```

Real result on 2026-12-13 (`--reporter=list`; port 4100 was held by another process, so the same two projects ran
against Orderly from this commit on a free port through an equivalent config):

```text
  ✓  1 [setup] › …/totp.setup.ts:15:1 › sign in with password and code (228ms)
  ✓  2 [chromium] › …/dashboard.test.ts:4:1 › starts signed in as the 2FA user (127ms)

  2 passed (892ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly's TOTP flow is built (`app/SPEC.md`, "Built" section): `POST /api/auth/login` answers 202 with a
  challenge, `POST /api/auth/login/totp` signs in; codes of the previous and next 30-second step are accepted.
- Resolved: no TOTP library is needed: `totp.ts` uses `node:crypto`. The server's own implementation passes the
  RFC 6238 SHA-1 test vectors (`app/server/test/features.test.ts`), and the setup test signs in with this helper.
- Resolved: `browserContext.credentials` with `create()`, `install()`, `get()` and the `credentials` option of
  `storageState()` are in the installed 1.66 type definitions (used for real in 25.3).
- Open: the Credentials page on playwright.dev was not opened for this lesson; the passkey part is narration only.
