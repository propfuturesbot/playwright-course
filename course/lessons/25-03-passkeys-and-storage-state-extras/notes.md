# 25.3 Passkeys and storage state extras

- **Type:** demo
- **Code:** `passkey.setup.ts`, `passkey.test.ts`, `passkeys.config.ts`, `state-file.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly lets a signed-in user add a passkey (`/account/passkeys`, "Add a passkey") and then sign in with it, without
email or password (`/login/passkey`, "Use a passkey"). The setup test calls `context.credentials.install()`, so
Playwright's virtual WebAuthn authenticator answers `navigator.credentials.create()` and `.get()` (emulated: no real
authenticator, no prompt). It signs in with the password of a fresh workspace's admin, adds a passkey ("Passkey 1"),
clears the cookies, signs in again with the passkey only, checks `context.credentials.get()` holds one credential
and saves `storageState({ path, indexedDB: true, credentials: true })`. After a passkey sign-in Orderly remembers
the account in IndexedDB, so the file carries cookies, local storage, IndexedDB and the passkey with its private key.
In `passkey.test.ts` the first test uses the file with `test.use({ storageState })` and starts signed in, holding the
passkey. The second loads it with `context.setStorageState()`, clears the cookies, sees "Last passkey sign-in on
this device" (from IndexedDB) and signs in with the restored passkey.

Left out: the `opfs` option (Orderly keeps nothing in the origin private file system) and the session storage
recipe with `addInitScript` (no Orderly page in this flow uses session storage).

## Commands on camera

```sh
npx playwright test -c course/lessons/25-03-passkeys-and-storage-state-extras/passkeys.config.ts
```

Real result on 2026-12-13 (port 4100 was held by another process, so the same two projects ran against Orderly
from this commit on a free port through an equivalent config):

```text
  ✓  1 [setup] › …/passkey.setup.ts:5:1 › add a passkey and sign in with it (347ms)
  ✓  2 [chromium] › …/passkey.test.ts:7:3 › with the saved state › starts signed in, holding the passkey (113ms)
  ✓  3 [chromium] › …/passkey.test.ts:19:1 › signs in again with the restored passkey (173ms)

  3 passed (1.2s)
```

The saved file had `cookies` (`orderly_session`), `origins[0].indexedDB` (database `orderly-device`) and
`credentials` (one entry with `id`, `rpId`, `userHandle`, `privateKey`, `publicKey`, `signCount`).

## Deliberate failure

None.

## VERIFY

- Resolved: the installed 1.66 type definitions: `Credentials.install()` overrides `navigator.credentials.create()`
  and `.get()` in all pages of the context; `create(rpId)`, `get({ rpId, id })`, `delete(id)`;
  `storageState({ indexedDB, credentials, opfs })`; `setStorageState()` clears and replaces the state and installs
  the virtual authenticator when the state contains credentials.
- Resolved: Orderly verifies the passkey on the server with `@simplewebauthn/server` (relying party id = host name,
  `localhost`); a fake answer is refused (`app/server/test/features.test.ts`).
- Open: the Credentials page on playwright.dev and UI mode from the outline's "Real on screen" are not part of the
  recorded run.
