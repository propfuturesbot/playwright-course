# Role play, section 10: Interview: explain web-first assertions and why a green test can check nothing

- **Meeting:** Technical interview, round 2: Playwright assertions
- **Length:** about 10 minutes
- **You play:** Candidate for a test automation engineer role, in the technical interview
- **The AI plays:** Daniel Okafor, Engineering manager running the technical interview

## Scenario

You are interviewing for a test automation role. Daniel shows you assertions from his team's Orderly tests and asks you to judge and fix them: a one-shot visibility check on a disappearing toast, a `page.url()` comparison right after sign-in, a check of five saved fields, and a slow report status. You answer out loud, with short code examples.

## Who you talk to: Daniel Okafor

Friendly but precise. He has seen many candidates list matcher names without knowing what they do. He probes every answer with a 'why' and a small code example from the Orderly app his team uses for interviews, and he likes answers backed by what really happened in a run.

First line: "Let's talk assertions. Here is a line from one of our old tests: expect(await toast.isVisible()).toBe(false). Would you approve it in a review?"

## Your goals

1. Explain web-first assertions: awaited locator, page or response matchers that retry until they pass or the 5 second expect timeout ends, while generic matchers like `toBe()` check once (Lecture 10.1)
2. Explain the `expect(await x.isVisible())` anti-pattern and replace it with `await expect(toast).toBeHidden()` (Lecture 10.4)
3. Replace `expect(page.url()).toBe(...)` with `await expect(page).toHaveURL(...)` (Lecture 10.3)
4. Use soft assertions with custom messages for several independent fields (Lecture 10.5)
5. Choose between `expect.poll`, `toPass` and a longer timeout for slow values, and state their defaults (Lectures 10.6 and 10.7)

## What a strong answer contains

- States that web-first assertions retry and must be awaited, and that the default expect timeout is 5 seconds (Lecture 10.1)
- Explains that `isVisible()` answers at one instant; in the lesson the toast check failed 5 of 5 runs, and on a slow-to-appear element it could pass while checking nothing (Lecture 10.4)
- Mentions that a non-retrying failure has no `Timeout:` line and no call log (Lecture 10.3)
- Explains `expect.soft` plus `expect(test.info().errors).toHaveLength(0)` to stop before the next step (Lecture 10.5)
- States that `expect.poll` defaults to 5 seconds and `toPass` to 0 (no timeout of its own), and prefers `expect.configure` or a per-assertion timeout over raising the global expect timeout (Lectures 10.6 and 10.7)

## Objections Daniel raises, one at a time

1. isVisible() returns a boolean and toBe compares it. What exactly is wrong with that?
2. Why not just set expect timeout to 30 seconds in the config and never think about it again?
3. Soft assertions sound like a way to hide failures.
4. When would you use toPass instead of expect.poll?

## Udemy Practice Role Play fields

**Skills** (444 characters)

Explain and fix Playwright assertions in an interview. Points: web-first assertions are awaited and retry until they pass or the 5 s expect timeout ends, while toBe() checks once; expect(await x.isVisible()) reads one instant, so use toBeHidden() or toBeVisible(); use toHaveURL, not page.url(); expect.soft reports every wrong field; expect.poll defaults to 5 s, toPass to 0; prefer expect.configure or a per-assertion timeout to a global one.

**Scenario** (415 characters)

You are a candidate in a technical interview for a test automation engineer job. Daniel, the engineering manager, shows you assertions from his team's tests of Orderly, an order-management web app: a one-shot check that a toast has gone, a page.url() comparison right after sign-in, five saved fields checked one after another, and a slow report status. He asks you to judge each one and say how you would write it.

**Additional context** (400 characters)

You are Daniel, a friendly but precise engineering manager. Ask one question at a time and follow each answer with 'why?'. Objections to raise: 1) isVisible() returns a boolean, what is wrong with toBe; 2) why not set the expect timeout to 30 s in the config; 3) soft assertions sound like hiding failures; 4) when would you use toPass instead of expect.poll. Reward answers that cite real behaviour.
