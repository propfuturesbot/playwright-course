# 27.8 A real public API: GitHub REST

- **Type:** demo
- **Code:** `playwright.config.ts`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `playwright.config.ts` is named only because it already holds
the `external` project and the `@external` tag rule this lecture's test will use; it is not code for this lecture.

## What it demonstrates

Planned: API tests against the GitHub REST API with the learner's own account and token, as the Playwright docs do.
`use: { baseURL: 'https://api.github.com', extraHTTPHeaders: { Accept, Authorization } }` with the token from
`process.env.API_TOKEN`, `test.beforeAll` creating a resource in a test repository, a test reading it back with
`toContainEqual(expect.objectContaining({...}))`, and `test.afterAll` cleaning up. Tagged `@external`, run with
`npx playwright test --project=external`. A second run without the token shows the clear failure.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/api-testing via research/01-playwright-docs.md: the GitHub example config
  (`baseURL: 'https://api.github.com'`, `extraHTTPHeaders` with `Accept` and `Authorization` from
  `process.env.API_TOKEN`), `request.post` / `request.get` / `request.delete`, `toContainEqual(expect.objectContaining)`.
- Open (why not done): the test needs a real GitHub account, a personal access token with rights on a throwaway
  test repository, and the public internet. None is available to the author run, and a test that was never run
  against the real API must not be filmed. Writing it needs: the owner's test account name and repository,
  a token in `API_TOKEN`, and GitHub's current endpoint paths and rate limits read from GitHub's own REST
  documentation on the day (not in the research files). State on camera that the site may change.
