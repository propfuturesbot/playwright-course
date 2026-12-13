# Role play, section 12: Coach a new teammate through debugging a failing test with the right tools

- **Meeting:** Pairing session: debugging Leo's order form test
- **Length:** about 10 minutes
- **You play:** Test engineer and onboarding buddy on the Orderly test team
- **The AI plays:** Leo Martins, Junior test engineer in his second week

## Scenario

Leo's new Orderly test, recorded with codegen and edited by hand, fails with only "Test timeout of 30000ms exceeded". You pair with him for ten minutes to show how to find the failing step with Playwright's own tools, and to fix a few habits on the way: the codegen draft, a leftover `page.pause()`, and a debug log he wants to share publicly.

## Who you talk to: Leo Martins

Eager and quick, but he debugs by adding console.log lines and re-running the whole suite. He recorded his first test with codegen and committed it almost unchanged, left a page.pause() in one file, and plans to paste a full DEBUG=pw:api log into a public issue. He asks many 'why' questions and learns fast from concrete steps.

First line: "My order form test just says 'Test timeout of 30000ms exceeded' and nothing else. I've added console.logs everywhere. What would you do?"

## Your goals

1. Choose a tool for the job: UI mode to see each action with Before and After snapshots, `--debug` and the Inspector to step through, `DEBUG=pw:api` for a log on a machine with no display (Lectures 12.2, 12.3 and 12.5)
2. Explain what `--debug` changes: headed browser, Inspector, default timeout 0, tests one by one (Lecture 12.3)
3. Explain that a codegen recording is a draft: sign-in through the helper in its own workspace, one clear name, and an assertion that the action worked (Lecture 12.1)
4. Explain why `page.pause()` must not be committed: headless it silently does nothing, and lint only warns (Lecture 12.3)
5. Warn that a `DEBUG=pw:api` log can contain the session cookie and must be cleaned before sharing (Lecture 12.5)

## What a strong answer contains

- Gives a step-by-step local debugging plan using real commands, for example `npx playwright test <file>:<line> --debug` or `--ui` (Lectures 12.2 and 12.3)
- Mentions Pick locator (Inspector, UI mode or VS Code) to check a locator against the live page (Lectures 12.3 and 12.4)
- Lists what to fix in a codegen draft, as in the lesson's cleaned-up `create-customer.spec.ts` (Lecture 12.1)
- States the real behaviour of a forgotten `page.pause()`: `1 passed` headless, warning `playwright/no-page-pause` (Lecture 12.3)
- Names the `set-cookie: orderly_session=...` risk in the API log (Lecture 12.5)

## Objections Leo raises, one at a time

1. console.log is faster than learning three new tools.
2. Codegen wrote the test for me. Why should I change it?
3. The page.pause() doesn't break CI, so why does it matter?
4. It's just a log. Why can't I paste it into the issue?

## Udemy Practice Role Play fields

**Skills** (428 characters)

Coach a teammate to debug a Playwright test with the right tools. Points: UI mode shows each action with Before/After snapshots; --debug opens a headed browser with the Inspector, timeout 0, tests one by one; Pick locator checks a locator on the live page; DEBUG=pw:api logs every call for machines with no display; a codegen recording is a draft to clean up; never commit page.pause(); a pw:api log can hold the session cookie.

**Scenario** (328 characters)

You are a test engineer and the onboarding buddy of Leo, a junior on the Orderly test team. His new order-form test, recorded with codegen and edited by hand, fails with only "Test timeout of 30000ms exceeded". He has been adding console.log lines. You pair with him for ten minutes to find the failing step and fix some habits.

**Additional context** (405 characters)

You are Leo, an eager junior in his second week. You debug with console.log, committed a codegen draft almost unchanged, left a page.pause() in one file, and want to paste a DEBUG=pw:api log into a public issue. Raise one at a time: 1) console.log is faster than learning new tools; 2) codegen wrote it, why change it; 3) page.pause() does not break CI, so why care; 4) it is just a log, why not paste it.
