# 53.4 Presenting it on your CV and GitHub

- **Type:** concept
- **Code:** `README.md`, `smoke.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

`README.md` is the capstone repository's README in the order the lecture gives: what the app is, the layers as a
Mermaid diagram (arrows point down only), how to run it, the pipeline badge, what the suite checks, a defects table
and what you would do next. The defects table is left empty on purpose: it is filled from the learner's own buggy
build run (no buggy build exists yet, see 53.2), so the course gives no numbers to copy. The badge URL has a `YOU`
placeholder for the learner's GitHub name. `smoke.spec.ts` is the run the README points to: its three test titles
match the "What the suite checks" list word for word (customers search in the UI, products by API, a viewer refused
with 403), so a stranger can check the README against the terminal.

## Commands on camera

```sh
npx playwright test course/lessons/53-04-presenting-it-on-your-cv-and-github
```

Real result:

```text
Running 3 tests using 1 worker
  ✓  1 [chromium] › smoke.spec.ts:13:1 › customers: search finds a customer (1.3s)
  ✓  2 [chromium] › smoke.spec.ts:23:1 › products: the API lists all 24 (31ms)
  ✓  3 [chromium] › smoke.spec.ts:32:1 › roles: a viewer cannot delete a customer (31ms)
  3 passed (1.7s)
```

Run on 2026-12-13 on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time. Earlier the same day the tests also passed with `npx playwright test <folder> --project=chromium --workers=1` against port 4100.

## Deliberate failure

None.

## VERIFY

- Resolved: 24 products per workspace (`app/SPEC.md` seed), viewer refused on delete (403), confirmed by the run.
- Open: licence and reuse terms for publishing work based on the course repo (outline VERIFY) are the owner's call.
- Open: no real GitHub repository or green badge exists; the README is the template the learner fills in.
