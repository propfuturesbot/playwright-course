# 43.3 BrowserStack Local: reaching Orderly on localhost

- **Type:** demo
- **Code:** `browserstack.yml`, `bs.config.ts`, `orderly-login.spec.ts`, `browserstack-local.yml`, `.github/workflows/lesson-43-3-browserstack-local.yml`
- **Playwright:** 1.66.0 (the BrowserStack runs use 1.65.2, as in 43.2)

Written 2026-12-13 now that a BrowserStack account exists. Not yet run: needs the credentials below.

## What it demonstrates

Orderly runs where the tests start (the laptop, or the GitHub runner), started by `webServer` in `bs.config.ts` as
in any local run. The browser runs at BrowserStack and cannot see that machine's `localhost` by itself. One line in
`browserstack.yml`, `browserstackLocal: true`, makes the SDK start the BrowserStack Local tunnel, and the Windows
Chrome session loads `http://localhost:4100/login`. The tests use the browser only and sign in through the form with
the seeded `viewer@orderly.test` (from `app/README.md`): `request` calls would run on our side, not in the remote
browser.

`browserstack-local.yml` and `.github/workflows/lesson-43-3-browserstack-local.yml` are identical; only
`workflow_dispatch`.

## Setup (owner, once)

As 43.2: secrets `BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY`.

## Commands on camera

```sh
gh workflow run lesson-43-3-browserstack-local.yml
# locally, after the 43.2 install step:
BROWSERSTACK_CONFIG_FILE=course/lessons/43-03-browserstack-local-reaching-orderly-on-localhost/browserstack.yml npx browserstack-node-sdk playwright test --config=course/lessons/43-03-browserstack-local-reaching-orderly-on-localhost/bs.config.ts
```

Real result on 2026-12-13, GitHub run 49123875386 (success). Orderly ran on the runner and the Windows 11 Chrome
session at BrowserStack reached it at `localhost:4100` through BrowserStack Local:

```text
  ✓  1 [chrome-latest:Windows 11-browserstack] › .../orderly-login.spec.ts:6:1 › the sign-in page of Orderly (3.0s)
  ✓  2 [chrome-latest:Windows 11-browserstack] › .../orderly-login.spec.ts:13:1 › a seeded user signs in (2.5s)
  2 passed (15.1s)
```

The dashboard video of Orderly /login is opened on recording day. The deliberate failure (tunnel off) is not run yet.

Local without BrowserStack on 2026-12-13: `npx playwright test -c .../bs.config.ts`: `2 passed (950ms)`.

## Deliberate failure

Change `browserstackLocal: true` to `browserstackLocal: false` in `browserstack.yml`: the remote browser cannot reach
`localhost:4100` and `page.goto('/login')` fails. Real output: TODO: run once secrets are set (do not commit the
failing version).

## VERIFY

- Resolved: `browserstackLocal` and `browserStackLocalOptions` (`localIdentifier`, `forceLocal`) from the official
  sample's `browserstack.yml`.
- Open: whether `localhost` works as the address through the tunnel on every platform (outline). 43.4 uses
  `bs-local.com` for the real phone.
