# 33.1 Typed env and config with validation

- **Type:** demo
- **Code:** `env-schema.ts`, `env.ts`, `env.config.ts`, `me.check.ts`, `.env.example`, `typed-env.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

One checked entrance for configuration. `env-schema.ts` holds the schema as plain TypeScript (Zod is not a
dependency of this repository): `loadEnv` checks `ORDERLY_BASE_URL` (must parse as a URL), `ORDERLY_API_TOKEN`
(must be set) and `ORDERLY_ENV` (`local` or `staging`, default `local`), collects every problem, and throws one
error that names the variables, never their values. `env.ts` calls it once with `process.env`; `env.config.ts`
imports the typed `env` and puts the base URL and the bearer token into `use`. `typed-env.spec.ts` proves it: the
schema names all three bad variables; the lesson config started without the token stops at start-up with the
variable named; with all three set (a fresh workspace's admin token) the config's one test, `me.check.ts`, passes.

## Commands on camera

```sh
npx playwright test course/lessons/33-01-typed-env-and-config-with-validation --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
  ✓  1 [chromium] › …/typed-env.spec.ts:19:1 › the schema names every bad variable (0ms)
exit 1 | Bad environment: ORDERLY_API_TOKEN is missing
  ✓  2 [chromium] › …/typed-env.spec.ts:27:1 › a missing token stops the run at start-up (418ms)
exit 0 | 1 passed
  ✓  3 [chromium] › …/typed-env.spec.ts:40:1 › with every variable set, the run is green (792ms)
  3 passed
```

## Deliberate failure

None committed; the missing-token run is made inside the test.

## VERIFY

- Resolved: config from environment variables (https://playwright.dev/docs/test-parameterize), `use.baseURL`
  and `extraHTTPHeaders` (https://playwright.dev/docs/test-configuration, https://playwright.dev/docs/api-testing).
- Resolved: `.env.example` is committed (`!.env.example` in `.gitignore`), real `.env*` files are ignored.
- Open: the outline names Zod 4; not added to the repo's dependencies. A Zod version of `env-schema.ts` would be the
  same shape (`z.object(...).safeParse(process.env)`).
