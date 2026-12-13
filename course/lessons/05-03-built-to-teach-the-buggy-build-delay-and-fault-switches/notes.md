# 5.3 Built to teach: the buggy build, delay and fault switches

- **Type:** demo
- **Code:** `switches.spec.ts`, `app/README.md`
- **Playwright:** 1.66.0

**Status: PARTLY READY.** The delay and fault switches exist and are tested here. Orderly now has the buggy build
(`?build=buggy` or the `x-orderly-build: buggy` header, app/README.md "The buggy build", commit 2d25e78), added on 2026-12-13 after this lesson was written. The half of the lecture that shows it, and the "Section 1
preview test failing for real against the buggy build", is not written here yet (see VERIFY).

## What it demonstrates

Two request headers break Orderly's API on purpose. `x-orderly-fail: 503` makes a call answer 503 with the
error code `forced_failure` (and only `/api` listens: `/login` with the same header still answers 200).
`x-orderly-delay: 1500` makes a call take at least 1.5 seconds. The web app forwards the same switches from
localStorage (`orderly.fail`, `orderly.delay`): with `orderly.fail` set to 500 the customers page shows the alert
"Customers failed to load: …"; removing the key and pressing "Try again" brings the data back.

## Commands on camera

```sh
curl -i -H "x-orderly-fail: 503" http://localhost:4100/api/health
curl -i -H "x-orderly-delay: 2000" http://localhost:4100/api/health
npx playwright test course/lessons/05-03-built-to-teach-the-buggy-build-delay-and-fault-switches
```

Real answers on 2026-12-12 from a second Orderly of the same build on port 4188: the fail header gave
`HTTP/1.1 503 Service Unavailable` with the body
`{"error":{"code":"forced_failure","message":"Forced failure: the x-orderly-fail header asked for status 503."}}`;
`x-orderly-delay: 1500` gave `200` after 1.50 s (curl `time_total` 1.501857).

The lesson tests, real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › …/switches.spec.ts:4:1 › x-orderly-fail makes an API call fail (16ms)
  ✓  3 [chromium] › …/switches.spec.ts:33:1 › the UI forwards the switch from localStorage (243ms)
  ✓  2 [chromium] › …/switches.spec.ts:22:1 › x-orderly-delay slows an API call down (1.5s)

  3 passed (2.2s)

VERIFY PASS
```

## Deliberate failure

None yet. (The planned real failure is the preview test against the buggy build; the build exists now, the
lesson code for it does not. 1.3 already shows a preview test red on the buggy build.)

## VERIFY

- Resolved (outline VERIFY "confirm the final switch names, and that they are accepted only on /api"):
  `x-orderly-delay: <ms>` (at most 10000) and `x-orderly-fail: <status>` (400 to 599), only while the test API is
  on (`ORDERLY_TEST_API`), and the localStorage keys `orderly.delay` and `orderly.fail` (app/README.md). The test
  shows a non-`/api` page ignoring the fail header.
- Resolved: with `orderly.fail` = 500 the customers page showed the alert "Customers failed to load: Forced
  failure: the x-orderly-fail header asked for status 500." and a "Try again" button (running app, 2026-12-12).
- Open (unblocked 2026-12-13): the buggy build now exists (`?build=buggy` or the `x-orderly-build: buggy` header, app/README.md "The buggy build", commit 2d25e78). Add the
  normal-versus-buggy page comparison and a real red run of the Section 1 preview tests
  (`course/lessons/01-02-…`) against it. The recorded lecture (walk narration) does not claim the build is missing.
- Resolved: `npx eslint course/lessons/05-03-built-to-teach-the-buggy-build-delay-and-fault-switches` is clean.
- TODO(recording): `/dashboard` under a delay with DevTools Network showing the slow call.
