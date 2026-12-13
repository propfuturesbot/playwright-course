# 41.1 Allure Report 2 and Allure Report 3

- **Type:** demo
- **Code:** `allure.config.ts`, `allurerc.mjs`, `which-allure.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The two parts of every Allure setup, and which generation we have. `allure.config.ts` is part one: the
`allure-playwright` reporter next to `line`, writing result files to `allure-results/`. `allurerc.mjs` is part two:
the config file of the Allure 3 report tool (a config file and plugins are Allure 3 things; Allure 2 is a Java
command-line tool). `which-allure.spec.ts` checks the setup itself: `package.json` has both packages
(`allure-playwright` 3.16.0, `allure` 3.34.1), `npx allure --version` prints a 3.x version, and Node is 22.18 or
newer, which the Allure 3 tool needs. Java is not installed on this Mac, so Allure 2 is not run.

## Commands on camera

From the repository root, with `L=course/lessons/41-01-allure-report-2-and-allure-report-3`:

```sh
npx playwright test -c $L/allure.config.ts
ls $L/allure-results
cd $L && npx allure generate allure-results
npx allure open --port 9331 $L/allure-report
```

Real results on 2026-12-13 (macOS, Node 22.23.5): `3 passed (793ms)`, with the printed lines
`allure-playwright 3.16.0`, `allure 3.34.1`, `npx allure --version: 3.34.1` and `node 22.23.5`;
`allure-results/` holds three `*-result.json` files and three `*-attachment.txt` files (the printed lines);
`generate` prints nothing; `open` prints `Allure is running on http://localhost:9331. Press CTRL+C to stop.`
The report's test page "the report tool is Allure 3, from npm" shows Passed, the Test body (Before Hooks,
Expect "toMatch", After Hooks, stdout) and the stdout attachment `npx allure --version: 3.34.1`; the footer says
`Ver: 3.34.1`.

Recorded by `course/video/captures/41-01/capture.spec.ts` (run, generate, open, the overview and that test page).

## Deliberate failure

None.

## VERIFY

- Resolved: versions from `package.json` and `npx allure --version`; Node requirement as in 41.2's notes.
- Open: the recording worker needs Node 22.18 or newer (the third test fails otherwise, which is the point).
