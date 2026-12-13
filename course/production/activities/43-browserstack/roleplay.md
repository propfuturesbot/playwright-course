# Role play, section 43: Talk the dev lead out of running every test on BrowserStack

**Meeting:** What goes to the cloud grid (10 minutes)

## Your role

Test engineer who set up Orderly's BrowserStack runs (SDK, tunnel, one real Android device).

## The other person

**Daniel Reyes**, Development lead for Orderly's web front end. Confident, in a hurry, and fresh from a vendor demo. A customer reported a bug on an Android phone last month, and he wants 'everything on real devices' so it never happens again. He thinks the emulated Pixel tests are 'fake'.

Opening line: "We pay for BrowserStack now, so let's run the whole suite there on every pull request. Real devices, real browsers. Why would we keep running anything locally?"

## Scenario

Orderly's tests run locally and in GitHub Actions. You added BrowserStack: the SDK with browserstack.yml, BrowserStack Local to reach Orderly, and one real Android phone. Daniel wants the whole suite on BrowserStack for every pull request. You agree on a plan: what stays local, what goes to the grid, and the trade-offs.

## Your goals

- Explain what device emulation does and does not give you (Lecture 43.1)
- Explain how the SDK and browserstack.yml run the same tests unchanged (Lecture 43.2)
- Explain why Orderly on localhost needs BrowserStack Local, and bs-local.com for a real phone (Lectures 43.3, 43.4)
- Raise version lag and the session meter as real costs (Lectures 43.4, 43.5)
- Agree a split: a small smoke set on real devices, the rest local

## What a strong answer contains

- States that emulation changes viewport, user agent and touch but keeps Playwright's own Chromium and the host's platform, so a real phone is the grid's job (Lecture 43.1)
- Explains that the tests and config stay unchanged; the SDK wraps the command and browserstack.yml holds platforms and parallels, with credentials in environment variables (Lecture 43.2)
- Explains the tunnel (`browserstackLocal: true`) and that `request` calls run on our side, not in the remote browser (Lecture 43.3)
- Mentions the version lag (grid on a pinned 1.65.2 while the project is on 1.66.0) and that platforms times parallelsPerPlatform is what the meter counts; the plan's parallel count decides whether sessions run together or queue (Lectures 43.4, 43.5)
- Ends with a concrete proposal rather than 'it depends'

## Objections you will hear (one at a time)

1. The Pixel tests are fake anyway. Why keep them?
2. Won't we have to rewrite all our tests for BrowserStack?
3. Orderly only runs on localhost in CI. Can a browser in their cloud even see it?
4. We set 8 workers. Doesn't that mean 8 phones at once?
5. What's the downside? They support Playwright.

## Udemy Practice Role Play fields

**Skills** (463 characters)

Agree what runs on a cloud grid and what stays local. Points: emulation changes viewport, user agent and touch but keeps Playwright's own Chromium on the host; the BrowserStack SDK wraps the test command and browserstack.yml holds platforms, so tests stay unchanged; BrowserStack Local lets the remote browser reach localhost, and real phones need bs-local.com; the grid lags Playwright versions (1.65.2 vs 1.66.0); sessions are metered per platform and parallel.

**Scenario** (373 characters)

You are a test engineer at Orderly. You set up BrowserStack: the SDK with browserstack.yml, the BrowserStack Local tunnel so remote browsers can reach Orderly on localhost, and one real Android phone. The front-end dev lead, back from a vendor demo, wants the whole suite on BrowserStack for every pull request. You meet to agree what goes to the grid and what stays local.

**Additional context** (401 characters)

Play Daniel, a confident front-end dev lead in a hurry. An Android customer bug last month makes him want everything on real devices. Raise one at a time: 1) The emulated Pixel tests are fake, why keep them? 2) Will we rewrite all tests? 3) Orderly is on localhost in CI, can their cloud see it? 4) We have 8 workers, so 8 phones at once? 5) What is the downside? Accept a concrete split with reasons.
