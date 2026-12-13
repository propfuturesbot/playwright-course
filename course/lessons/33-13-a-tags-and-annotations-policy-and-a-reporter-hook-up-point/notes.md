# 33.13 A tags and annotations policy, and a reporter hook-up point

- **Type:** demo
- **Code:** `tag-policy.ts`, `tagged.spec.ts`, `tag-reporter.ts`, `tags.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A written policy (`tag-policy.ts`): two tags, `@smoke` and `@regression`, each with what it means and when it runs,
and one annotation type, `issue`. Tests carry tags and an `issue` annotation in the details object. A small custom
reporter reads them at `onTestEnd` (counting only the last attempt of a test, warning about any tag not in the
policy, printing `issue` annotations) and prints one summary line at `onEnd`. `tags.config.ts` is the hook-up point:
the `reporter` array where later integrations are added.

## Commands on camera

```sh
npx playwright test -c course/lessons/33-13-a-tags-and-annotations-policy-and-a-reporter-hook-up-point/tags.config.ts
npx playwright test -c course/lessons/33-13-a-tags-and-annotations-policy-and-a-reporter-hook-up-point/tags.config.ts --grep @smoke
npx playwright show-report
```

Real results on 2026-12-12 (own config, run while holding the Orderly port lock). The first command:

```text
  ✓  1 …/tagged.spec.ts:5:1 › the dashboard opens @smoke (150ms)
  ✓  2 …/tagged.spec.ts:17:1 › the customers list opens @smoke (153ms)
  ✓  3 …/tagged.spec.ts:29:1 › a viewer cannot delete a customer @regression (253ms)
  issue: a viewer cannot delete a customer: Viewers see Delete customer; the API refuses

  3 passed (1.2s)
Tags (passed): @smoke 2 passed | @regression 1 passed
```

The second (`--grep @smoke`): `2 passed (950ms)`, then `Tags (passed): @smoke 2 passed`. The same spec under the
repo config (`course/tools/verify-lesson.py`): `3 passed (1.1s)`, VERIFY PASS. The report was not opened here.

## Deliberate failure

None.

## VERIFY

- Resolved: tags as `{ tag: '@smoke' }` in the details object, annotations as `{ annotation: { type: 'issue',
  description } }`, `--grep @smoke` (research/01, Annotations, https://playwright.dev/docs/test-annotations). Custom
  reporter implementing `Reporter` from `@playwright/test/reporter` with `onTestEnd(test, result)` and
  `onEnd(result)`, registered as `reporter: './tag-reporter.ts'` in an array (research/01, Reporters).
  `TestCase.tags`, `TestCase.annotations`, `TestCase.retries`, `TestResult.retry` and `TestResult.status` are in
  the class lists of research/01.
- Resolved: the eslint rule `playwright/valid-test-tags` rejects tags passed as constants, so the tests use literal
  tags and the reporter checks them against the policy instead.
- Open: the HTML report's tag filter (click a tag) is a recording shot.
