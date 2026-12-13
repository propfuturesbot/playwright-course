# 45.1 Linking tests to issues with annotations and tags

- **Type:** demo
- **Code:** `linked.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The Orderly "create an order" test carries a `@smoke` tag and an `issue` annotation whose description is the
Jira issue URL; a second test adds an `issue` annotation while it runs with `test.info().annotations.push()`.
`--grep @smoke` runs only the tagged test, and the HTML report shows the annotations on each test.

## Commands on camera

```sh
npx playwright test course/lessons/45-01-linking-tests-to-issues-with-annotations-and-tags --grep @smoke
npx playwright test course/lessons/45-01-linking-tests-to-issues-with-annotations-and-tags
npx playwright show-report
```

Real results on 2026-12-12 (`--project=chromium`):

```text
Running 1 test using 1 worker
  ✓  1 [chromium] › course/lessons/45-01-linking-tests-to-issues-with-annotations-and-tags/linked.spec.ts:13:1 › create an order @smoke (293ms)
  1 passed (1.0s)
```

```text
Running 2 tests using 2 workers
  ✓  1 [chromium] › course/lessons/45-01-linking-tests-to-issues-with-annotations-and-tags/linked.spec.ts:36:1 › filter orders by status (216ms)
  ✓  2 [chromium] › course/lessons/45-01-linking-tests-to-issues-with-annotations-and-tags/linked.spec.ts:13:1 › create an order @smoke (311ms)
  2 passed (1.0s)
```

The HTML report of that run, test "create an order", Annotations panel (read with an accessibility snapshot):
`text: "issue:"` and `link "https://orderly-course.atlassian.net/browse/ORD-12"`, so the URL is a real link.
`python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (2 passed (1.0s), chromium).

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/test-annotations (research "Annotations"): the details object with `tag`
  and `annotation: { type, description }`, runtime `test.info().annotations.push({ type, description })`, tags
  start with `@`, `--grep @smoke`; the HTML reporter shows every annotation except types starting with `_`.
- Resolved: the HTML report renders a URL description as a link (checked in the real report, above).
- Resolved: the order flow (combobox "Customer", option "Avery Abbot", "Product" select, "Place order", dialog
  "Place order?", heading "Order ORD-1041") is the same as in 14.5, run against the real app.
- Open (blocking for the outline's "Real on screen"): the Jira site. `orderly-course.atlassian.net` is a placeholder
  for the course's Jira Free site and its issue keys `ORD-12` and `ORD-31`: create the site and the two issues, then
  change the `JIRA` constant and re-run before recording. The link in the report was not opened.
