# Adopting the framework

For a new team or a new engineer. Follow it top to bottom.

1. Install: `npm ci`, then `npx playwright install chromium`.
2. Read `ARCHITECTURE.md` (the layers and the where-does-X-go
   table) and `BEST-PRACTICES.md`.
3. Turn on the pre-commit hook once per clone. The script is
   `course/lessons/35-03-pre-commit-and-pull-request-checks/hooks/pre-commit`.
4. Run one existing spec to see green:
   `course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/customers.spec.ts`.
5. Write your first test next to it: a page object first, then a
   flow if the steps repeat, then the spec.
6. Open a pull request. The gate in
   `course/lessons/35-03-pre-commit-and-pull-request-checks/pull-request.yml`
   must be green before anyone reviews it.
