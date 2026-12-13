# 44.2 Sauce Connect and getting results back

- **Type:** demo
- **Code:** `.sauce/config.yml`, `sauce.config.ts`, `orderly.spec.ts`, `sauce-tunnel.yml`, `.github/workflows/lesson-44-2-sauce-connect.yml`
- **Playwright:** 1.66.0 (the suite runs on Sauce's 1.63.0)

Written 2026-12-13 now that a Sauce Labs account exists. Not yet run: needs the credentials below.

## What it demonstrates

Orderly runs on our machine (in CI: the GitHub runner), the tests run in Sauce's VM, and a Sauce Connect 5 tunnel
named `orderly-tunnel` joins the two. The config's `sauce.tunnel` block names the tunnel; `env.ORDERLY_URL` gives
the VM the address `http://orderly.test:4100`; `artifacts.download` brings `junit.xml` and screenshots back into
`./artifacts/`. The workflow starts Orderly, adds `127.0.0.1 orderly.test` to the runner's `/etc/hosts`, starts the
tunnel with `saucelabs/sauce-connect-action@v3`, runs `saucelabs/saucectl-run-action@v4` with `tunnel-name`, and
uploads the artifacts.

Why `orderly.test` and not `localhost`: in Sauce's VM, `localhost` is the VM. Sauce Connect 5 denies localhost by
default (`--proxy-localhost deny`) and proxies it only on a fixed port list when allowed; 4100 is not on the list
shown in the docs, and browsers treat localhost as themselves. A name that exists only in the hosts file of the
machine running Sauce Connect is the docs' own workaround ("localtestsite"): the tunnel resolves it to our Orderly.
The tests are browser-only (sign-in page, seeded `viewer@orderly.test` from `app/README.md` signs in) because the
page traffic is what goes through the tunnel; whether the runner's own `request` calls in the VM do is unknown.

`sauce-tunnel.yml` and `.github/workflows/lesson-44-2-sauce-connect.yml` are identical; only `workflow_dispatch`.

## Setup (owner, once)

As 44.1: secrets `SAUCE_USERNAME`, `SAUCE_ACCESS_KEY`; optional variable `SAUCE_REGION`.

Locally instead of CI: start Orderly (`npm run app`), add `127.0.0.1 orderly.test` to `/etc/hosts`, install Sauce
Connect 5 (https://docs.saucelabs.com/secure-connections/sauce-connect-5/installation/) and start it in another
terminal with `sc run --region us-west --tunnel-name orderly-tunnel` (username and key from your environment), then
`saucectl run` in this folder.

## Commands on camera

```sh
gh workflow run lesson-44-2-sauce-connect.yml
# locally, the same specs straight against Orderly (no Sauce)
npx playwright test -c course/lessons/44-02-sauce-connect-and-getting-results-back/sauce.config.ts
```

Real result on 2026-12-13, GitHub run 49123880515 (success, with the regex `testMatch` fix from 44.1). Orderly on the
runner, Sauce Connect 5 started by the action, the tests in Sauce's Windows 11 VM reaching `http://orderly.test:4100`
through the tunnel:

```text
saucectl run -c .sauce/config.yml --region us-west-1 --tunnel-name orderly-tunnel
INF Running Playwright in Sauce Labs. region=us-west-1 tunnel=orderly-tunnel
INF Tunnel is ready! tunnel=orderly-tunnel
INF Runner Config uploaded. duration=10m24s
INF Suite passed. passed=true suite="orderly via tunnel, Windows 11 chromium"
  ✔    orderly via tunnel, Windows 11 chromium         19s    passed    chromium 153    Windows 11           1
  ✔    All suites have passed                          19s
```

The `sauce-artifacts` upload held `artifacts/orderly-via-tunnel--Windows-11-chromium/junit.xml` (2 tests, 0
failures: "the sign-in page of Orderly", "a seeded user signs in") and `orderly.log`. Note the 10 m 24 s spent
uploading the runner config on Sauce's side in this run; the tests themselves took 19 s.

Local without Sauce on 2026-12-13: `2 passed (608ms)` against `http://localhost:4100`. Orderly also answered a
request sent with `Host: orderly.test:4100` (it does not check the host name).

## Deliberate failure

None.

## VERIFY

- Resolved: `tunnel` and `artifacts` keys from the YAML reference; tunnel action inputs (`username`, `accessKey`,
  `region`, `tunnelName`) from `saucelabs/sauce-connect-action` v3.0.0 `action.yml`; that action starts the
  Sauce Connect binary on the runner itself (not in a container), so the runner's `/etc/hosts` applies.
- Resolved (run 49123880515): the tunnel action accepted region `us-west-1`, and `orderly.test` reached the runner's
  Orderly through the tunnel; both browser-only tests passed.
- Open: why the runner config upload took 10 m 24 s (Sauce side); watch it on recording day.
- Resolved: `junit.xml` from the suite's reporter is what `artifacts.download` brings back, one folder per suite.
- Open: Sauce's own merged report (`reporters.junit` in the YAML reference) is not tried.
