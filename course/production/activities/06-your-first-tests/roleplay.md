# Role play, section 6: Walk a developer through a red test instead of adding a sleep

**Meeting:** Quick call about a red test (10 minutes)

## Your role

Test engineer at Orderly who wrote the customers-page test that just failed.

## Who you talk to: Tom Becker, Frontend developer at Orderly

Friendly but in a hurry. Saw the test go red, noticed it took over 5 seconds, and assumes the test is "flaky" and needs a sleep. Has never read a Playwright failure message top to bottom.

They open with: "Your customers test went red and it hung for five seconds. Classic flaky test. Can you just add a sleep before the check so it stops bothering us?"

## The situation

The test "the customers page lists ten of sixty" failed. The failure says Expected "Showing 1 to 10 of 61 customers", Received "Showing 1 to 10 of 60 customers", Timeout 5000ms. A developer wants a sleep. Read the failure with him and show how to rerun just that test and look at it.

## Your goals

- Read the failure top to bottom: assertion, locator, expected, received, timeout, call log, line (Lecture 6.5)
- Explain why it took 5 seconds: web-first assertions retry until the expect timeout (Lectures 6.2, 6.5)
- Show how to run just this test: by file, by `file:line`, or with `-g`, and with `--headed` to watch (Lecture 6.4)
- Point to the HTML report with `npx playwright show-report` and UI mode for stepping through (Lectures 6.5, 6.6)

## What a strong performance contains

- Says the locator resolved every time (the call log) and the text stayed 60, so a sleep changes nothing (Lecture 6.5)
- Explains `Timeout: 5000ms` is the `expect` timeout, not the 30 second test timeout (Lecture 6.5)
- Explains web-first assertions retry on their own, so there is no sleep in good tests (Lecture 6.2)
- Gives concrete commands: `npx playwright test <file>:<line>`, `-g "<title>"`, `--headed`, `npx playwright show-report` (Lectures 6.4, 6.5)
- Concludes the expected value (61) is wrong or the data changed, and that is what to look at (Lecture 6.5)

## Objections Tom raises, one at a time

1. It waited five seconds, so the page must be slow. A sleep fixes slow pages.
2. I don't have time to read that wall of text.
3. Can't you just rerun the whole suite until it passes?
4. How would I even run only that one test?

## Udemy Practice Role Play fields

**Skills** (405 characters)

Read a Playwright failure message instead of adding a sleep. Go through it in order: assertion (toHaveText), locator, Expected 61 vs Received 60, Timeout 5000ms, call log showing the locator resolved each time, the line. Web-first assertions retry until the 5 s expect timeout, so a sleep changes nothing. Rerun one test by file:line or -g, watch with --headed, open npx playwright show-report or UI mode.

**Scenario** (295 characters)

You are the test engineer at Orderly. Your test "the customers page lists ten of sixty" just failed: Expected "Showing 1 to 10 of 61 customers", Received "...of 60 customers", Timeout 5000ms, about 5.3 s. A frontend developer calls you and wants you to add a sleep. Walk him through the failure.

**Additional context** (371 characters)

Play Tom, a friendly but hurried frontend developer who thinks any red test is flaky. Raise one point at a time: 1) it waited five seconds so the page is slow, add a sleep; 2) no time to read that wall of text; 3) just rerun the whole suite until green; 4) how would I run only that one test. Accept the explanation once the learner uses the expected and received values.
