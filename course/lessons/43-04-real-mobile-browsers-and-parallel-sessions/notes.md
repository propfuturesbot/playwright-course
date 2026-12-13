# 43.4 Real mobile browsers and parallel sessions

- **Type:** demo
- **Code:** `browserstack.yml`, `bs.config.ts`, `device.spec.ts`, `browserstack-devices.yml`, `.github/workflows/lesson-43-4-browserstack-devices.yml`
- **Playwright:** 1.66.0 (the BrowserStack runs use 1.65.2, as in 43.2)

Written 2026-12-13 now that a BrowserStack account exists. Not yet run: needs the credentials below.

## What it demonstrates

A `platforms` entry with `deviceName: Samsung Galaxy S22 Ultra`, `osVersion: 12.0`, `browserName: chrome` (the
SDK's own sample entry) next to Windows 11 Chrome. With `parallelsPerPlatform: 1` that asks for two sessions at
once; the plan's parallel count decides whether both run or one queues, whatever `workers` says. The test signs in
on each platform and records the width and user agent the device reported as a `device` annotation. Orderly has no
phone layout yet (a "later slice" in `app/SPEC.md`), so this lecture shows the same page on a real phone, not a
responsive-layout check; the outline's "responsive layout test" waits for that slice.

The address is `http://bs-local.com:4100`: BrowserStack's name for localhost on the machine running BrowserStack
Local, because real devices treat `localhost` as themselves. `bs-local.com` also resolves to 127.0.0.1 on our side,
so the same config runs locally without BrowserStack (`ORDERLY_HOST` overrides it).

`browserstack-devices.yml` and `.github/workflows/lesson-43-4-browserstack-devices.yml` are identical; only
`workflow_dispatch`.

## Setup (owner, once)

As 43.2: secrets `BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY`. Real Android devices need a plan that includes
mobile (the research lists "Desktop & Mobile"); check what the trial includes.

## Commands on camera

```sh
gh workflow run lesson-43-4-browserstack-devices.yml
# locally, after the 43.2 install step:
BROWSERSTACK_CONFIG_FILE=course/lessons/43-04-real-mobile-browsers-and-parallel-sessions/browserstack.yml npx browserstack-node-sdk playwright test --config=course/lessons/43-04-real-mobile-browsers-and-parallel-sessions/bs.config.ts
```

Real result on 2026-12-13, GitHub run 49123877823 (success). Both platforms signed in to Orderly through the tunnel
at `bs-local.com:4100`, including the real Samsung Galaxy S22 Ultra:

```text
  ✓  2 [chrome-latest:Windows 11-browserstack] › .../device.spec.ts:6:1 › a seeded user signs in (2.3s)
  ✓  1 [chrome-Samsung Galaxy S22 Ultra:12.0-browserstack-mobile] › .../device.spec.ts:6:1 › a seeded user signs in (3.9s)
  2 passed (42.5s)
```

Whether the two sessions ran at the same time or one waited is read from the dashboard on recording day.

Local without BrowserStack on 2026-12-13: `bs-local.com` resolved to 127.0.0.1 and
`npx playwright test -c .../bs.config.ts` gave `1 passed (1.4s)`.

## Deliberate failure

None.

## VERIFY

- Resolved: the Android platform keys from `browserstack.yml.sample` in `browserstack-node-sdk` 1.81.7;
  `parallelsPerPlatform` from the official sample ("3 platforms and parallelsPerPlatform 2 = 6 parallel threads").
- Resolved (run 49123877823): the same test ran unchanged on the real Android device.
- Open: iOS Safari is not in the yml: the outline says no iPhone session is promised unless it runs. Try
  `deviceName: iPhone 15`, `osVersion: 17`, `browserName: safari` once and add it only if it works.
- Open: how many parallels the trial gives.
