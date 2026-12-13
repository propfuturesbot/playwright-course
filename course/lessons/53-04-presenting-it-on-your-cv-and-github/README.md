# orderly-tests

Playwright tests for Orderly, a small back-office app:
customers, products, orders, tasks and three roles.

## Layers

```mermaid
flowchart TD
  tests --> fixtures
  fixtures --> pages[page objects]
  fixtures --> api[API clients]
  pages --> config
  api --> config
```

Tests never hold locators. Arrows point down only.

## Run it

```sh
npm ci
npx playwright install chromium
npx playwright test smoke.spec.ts
```

## Pipeline

![CI](https://github.com/YOU/orderly-tests/actions/workflows/ci.yml/badge.svg)

The badge shows the last run of the workflow ci.yml.

## What the suite checks

- customers: search finds a customer
- products: the API lists all 24
- roles: a viewer cannot delete a customer

## Defects found

From your own run of the buggy build, one line each:

| Id | What is wrong | Plan row | Evidence |
| --- | --- | --- | --- |

## Next

What you would do with one more week.
