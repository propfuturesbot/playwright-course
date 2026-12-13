# Architecture

How the Orderly test framework is built. Every path below is a
real file; the docs check fails the build if one goes missing.

## Layers

Tests call flows, flows call page objects, page objects own the
locators. Each layer talks only to the one below it.

| Layer | Example file |
|---|---|
| Spec | `course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/customers.spec.ts` |
| Flow | `course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/flows/find-customers.ts` |
| Page object | `course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/pages/customers-page.ts` |
| Sign-in helper | `course/lessons/_shared/sign-in.ts` |
| Fresh workspace | `course/lessons/_shared/workspace.ts` |

## Where does X go?

| I want to... | Put it in |
|---|---|
| find an element | a page object in `pages/` |
| do a multi-step user task | a flow in `flows/` |
| check behaviour | a spec, with web-first assertions |
| sign in or get test data | the helpers in `course/lessons/_shared/` |
| change the run (projects, retries) | `playwright.config.ts` |

## The checks that keep it true

- Types: `npx tsc -p tsconfig.json --noEmit` (`tsconfig.json`)
- Lint: `eslint.config.mjs`
- Layer rules: `course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/rules.eslint.config.mjs`
- Pull-request gate: `course/lessons/35-03-pre-commit-and-pull-request-checks/pull-request.yml`
