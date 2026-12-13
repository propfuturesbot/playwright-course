# 27.8 A real public API: GitHub REST

- **Type:** demo
- **Code:** `github.spec.ts`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

API tests against a production API we do not own: GitHub's public REST API, read-only and without a token.
`test.use` sets `baseURL: 'https://api.github.com'` and an `Accept: application/vnd.github+json` header through
`extraHTTPHeaders`. One test reads the public `microsoft/playwright` repository, checks `toBeOK()`, the
`x-ratelimit-limit` header (60 requests an hour without a token) and fields with
`toEqual(expect.objectContaining(...))`; the other reads its releases and finds `v1.66.0` with
`toContainEqual(expect.objectContaining(...))`. Both carry the `@external` tag, so the default run leaves them out
and `--project=external` (in `playwright.config.ts`) runs them.

## Commands on camera

```sh
npx playwright test course/lessons/27-08-a-real-public-api-github-rest --project=external
```

Real result on 2026-12-13:

```text
Running 2 tests using 2 workers

  ✓  1 [external] › …/github.spec.ts:11:1 › a public repository @external (266ms)
  ✓  2 [external] › …/github.spec.ts:28:1 › its releases include 1.66.0 @external (281ms)

  2 passed (598ms)
```

Without `--project=external` on 2026-12-13: `Error: No tests found.` (the `grepInvert` in `playwright.config.ts`
leaves `@external` tests out of the default `chromium` project).

## Deliberate failure

None. (A failing `toContainEqual` prints the whole releases array, too long for the screen, and every extra run
spends requests from the 60-an-hour limit.)

## VERIFY

- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: the GitHub example config
  (`baseURL: 'https://api.github.com'`, `extraHTTPHeaders` with `Accept`), "can also be set with `test.use()`",
  `request.get`, `toContainEqual(expect.objectContaining)`.
- Resolved by a real run on 2026-12-13: `GET /repos/microsoft/playwright` and `GET
  /repos/microsoft/playwright/releases?per_page=10` answer without a token; the unauthenticated limit header
  `x-ratelimit-limit` is `60`; `v1.66.0` is in the first ten releases.
- Not shown, on purpose: the outline's authenticated part (a personal token in `API_TOKEN` sent as
  `Authorization`, `test.beforeAll` creating a resource in a test repository, `test.afterAll` cleaning it up, and
  the run without the token failing). It needs a real account and a token, and no token or secret may be used or
  shown in this course. Say on camera that writing to GitHub needs a token and is left out.
- Open (recording): the site may change. Re-run before filming; when a newer release pushes `v1.66.0` out of the
  first ten, update the tag in `github.spec.ts` and this file.
