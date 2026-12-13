# 4.4 Promises and async/await: why every Playwright call is awaited

- **Type:** demo
- **Code:** `awaited.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The browser is another process, so every Playwright call returns a promise: a buzzer now, the result later. The
first test holds the buzzer from `page.title()`, shows it is a `Promise`, then `await`s it for the real title.
The second test clicks "New customer" with `await` and only then reads `page.url()`, a plain value that is not
retried. The deliberate failure removes that one `await`: the test runs on before the click has happened and fails
on the next line, not on the click. Generic matchers on plain values (`toBe`, `toContain`, `toBeInstanceOf`) need no
`await`; async assertions such as `toBeVisible()` wait and retry, so they do.

## Commands on camera

```sh
npx playwright test course/lessons/04-04-promises-and-async-await-why-every-playwright-call-is-awaited
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`; three runs in a row, all green):

```text
  ✓  1 [chromium] › …/awaited.spec.ts:13:1 › a Playwright call returns a promise (134ms)
  ✓  2 [chromium] › …/awaited.spec.ts:26:1 › await the click before reading the URL (224ms)

  2 passed (968ms)

VERIFY PASS
```

## Deliberate failure

Walk off with the buzzer. Edit `awaited.spec.ts` (do not commit it):

- old text: `  await page.getByRole('link', { name: 'New customer' }).click();`
- new text: `  page.getByRole('link', { name: 'New customer' }).click();`

Real output on 2026-12-12 (a copy named `tmp-broken.spec.ts` in this folder, then deleted). Two errors: the URL
check fails first, because the click has not happened yet; then the click itself is cut off because the test has
already ended:

```text
    Error: expect(received).toContain(expected) // indexOf
    Expected substring: "/customers/new"
    Received string:    "http://localhost:4100/customers"
    > 32 |   expect(page.url()).toContain('/customers/new');

    Error: locator.click: Test ended.
    Call log:
      - waiting for getByRole('link', { name: 'New customer' })
        - locator resolved to <a data-discover="true" href="/customers/new" class="button button-primary">New customer</a>
      - attempting click action
        - waiting for element to be visible, enabled and stable
    > 29 |   page.getByRole('link', { name: 'New customer' }).click();
```

(Blank lines and the surrounding source lines of the real output are left out here.) Lecture 4.8 shows ESLint
catching the same line before any browser opens.

## VERIFY

- Resolved (outline VERIFY "capture the exact failure of a missing await"): captured above from a real run. In
  three trial versions (missing `await` on the last click, on a non-retried check, on an assertion), every run
  failed, and the error for the click was always `locator.click: Test ended.`
- Resolved: research/01 (assertions page): auto-retrying assertions "must be awaited"; non-retrying ones are
  `toBe()`, `toContain()`, `toBeInstanceOf()` and the others in that list.
- Resolved: the page title "Customers · Orderly" is set after the page renders (on load it is "Orderly"), so the
  first test waits for the heading "Customers" before reading it. Found by a real failing run.
- Resolved: `npx eslint course/lessons/04-04-promises-and-async-await-why-every-playwright-call-is-awaited` is clean.
- TODO(recording): Orderly reacting late in the headed browser during the failing run; the best-practices page at
  its section on linting and floating promises.
