# 27.6 Timing and connection details: `apiResponse.timing()`

- **Type:** demo
- **Code:** `timing.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The same `GET /api/health` twice: once normally and once with Orderly's `x-orderly-delay: 1500` header. Both
`response.timing()` objects are attached to the HTML report as JSON, and the test shows where the time went: the
slow call's first byte (`responseStart`) arrives 1.5 seconds after the request started, the fast one well before.
The second test reads `serverAddr()` (the address and port that answered) and `securityDetails()`, which is
`null` over plain http. The lecture says why no timing threshold is asserted in a functional suite.

## Commands on camera

```sh
npx playwright test timing.spec.ts
npx playwright show-report
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `2 passed (2.2s)`, VERIFY PASS (`serverAddr().port` 4100).
TODO(recording): the timings attachment in the HTML report.

One real `timing()` of the delayed call (2026-12-12, a second Orderly on another port): `domainLookupStart: 0`,
`domainLookupEnd: 4.69`, `connectStart: 4.69`, `secureConnectionStart: -1`, `connectEnd: 5.05`,
`requestStart: 5.05`, `responseStart: 1508.25`, `responseEnd: 1510.10`; `serverAddr()` gave `ipAddress: '::1'`.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/api/class-apiresponse (2026-12-12): `timing()` "Added in: v1.62", fields
  `startTime`, `domainLookupStart`, `domainLookupEnd`, `connectStart`, `secureConnectionStart`, `connectEnd`,
  `requestStart`, `responseStart`, `responseEnd` (milliseconds relative to `startTime`, -1 if not available);
  `serverAddr()` "Returns the IP address and port of the server"; `securityDetails()` resolves to `null` for
  non-HTTPS responses.
- Resolved (outline VERIFY): `failOnStatusCode`, `maxRedirects` and `timeout` exist as request options (1.66.0
  types; the class page lists them). Not used in the code; mention only.
- Resolved: `x-orderly-delay: <ms>` delays the answer (app/README.md "Delay and fault switches").
- Resolved: `testInfo.attach(name, { body, contentType })` via research/01-playwright-docs.md (TestInfo).
- Open: the DevTools Timing tab and the report attachment are recorded by a person.
- Resolved (2026-12-13): `responseStart` is fractional and once came in at 1499.9 ms for the 1500 ms delay;
  the test rounds it up before comparing (20 runs passed).
