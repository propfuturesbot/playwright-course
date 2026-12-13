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

Real result (tunnel start, `saucectl run`, downloaded `artifacts/`, Sauce result page showing the tunnel): TODO: run
once secrets are set.

Local without Sauce on 2026-12-13: `2 passed (608ms)` against `http://localhost:4100`. Orderly also answered a
request sent with `Host: orderly.test:4100` (it does not check the host name).

## Deliberate failure

None.

## VERIFY

- Resolved: `tunnel` and `artifacts` keys from the YAML reference; tunnel action inputs (`username`, `accessKey`,
  `region`, `tunnelName`) from `saucelabs/sauce-connect-action` v3.0.0 `action.yml`; that action starts the
  Sauce Connect binary on the runner itself (not in a container), so the runner's `/etc/hosts` applies.
- Open: the region value for the tunnel action (`us-west-1` passed; its README example uses `us`). If it is refused,
  set `SAUCE_REGION` to the form both actions accept or give the tunnel step its own value.
- Open: that `orderly.test` resolves through the tunnel in a real run (Sauce result page: tunnel in use). Fallback:
  run Orderly on a port in Sauce's localhost list and set `proxyLocalhost: allow` on the tunnel action.
- Open: whether `junit.xml` written by the suite's reporter is the name the artifacts download sees, and whether
  Sauce also offers its own merged report (`reporters.junit` in the YAML reference).
