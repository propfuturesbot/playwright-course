# 25.3 Passkeys and storage state extras

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it shows what is missing; it is not
code for this lecture.

Orderly has no passkey (WebAuthn) sign-in: no `navigator.credentials` call in the web app and no WebAuthn route in
the server. The lecture's goal, "sign in with a virtual passkey", cannot be shown on Orderly. The storage-state half
(`indexedDB: true`, `setStorageState`, the session storage recipe) could be shown, but Orderly keeps nothing in
IndexedDB either.

## What it demonstrates

Planned: `browserContext.credentials` with `create()`, `install()` and `get()`, `storageState({ indexedDB: true })`,
the `credentials` and `opfs` options, `browserContext.setStorageState()`, and the manual session storage recipe with
`addInitScript`; a second test starting signed in.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: grep of `app/` for webauthn, passkey, PublicKeyCredential and indexedDB: no hits (2026-12-12).
- Resolved: `Credentials` exists in the installed 1.66.0 types (`browserContext.credentials`); not read in detail.
- Open (outline VERIFY): decide the target. A passkey sign-in on Orderly must be built first.
