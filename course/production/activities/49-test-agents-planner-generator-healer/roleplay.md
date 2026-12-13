# Role play: Stop the team from merging the healer's green patches unread

Section 49. Meeting: Night-run review: healer patches (10 minutes).

## Your role

Test engineer on the Orderly team who set up Playwright's test agents (planner, generator, healer) in the repo.

## Who you talk to

**Dana Okafor**, Engineering manager for the Orderly web team.

Practical, short on time, measured on release dates. She likes the idea of a healer that turns red tests green overnight and sees review as a cost. Not a tester, but she listens to concrete examples and changes her mind when shown one.

Opening line: "The healer fixed four red tests last night and the run is green. Can we just auto-merge its patches from now on?"

## Scenario

The night run went red on four tests. The healer agent patched all four and the run is green. One patch renamed a button locator from "Submit order" to "Place order". Another changed an expected order total from $13.50 to $4.50 so it matches what the app now shows. Dana wants to auto-merge healer patches to save review time. You must explain what the agents do, which patch is fine, which one hides a real bug, and what review you need, without blocking the team.

## Your goals

1. Explain what each test agent takes in and produces: planner (request and seed to a plan in specs/), generator (plan to test files), healer (failing test to a patch or a fixme skip) (Lectures 49.3, 49.4, 49.5)
2. Accept the locator rename as the right kind of healer fix, because the test was stale and the app was right (Lecture 49.5)
3. Reject the changed total: the healer's job is to make the test pass, so a changed expected value or a new skip can hide a real regression (Lecture 49.5)
4. Propose a light review rule: a person reads every healer diff; renames are quick, changed assertions, longer timeouts and new fixme skips need evidence (Lecture 49.5)
5. Mention that agent cards are regenerated after each Playwright upgrade so they match the installed tools (Lecture 49.6)

## What a strong answer contains

- Names the three agents and their inputs and outputs correctly, including that the planner runs the seed test first and the generator copies it (Lectures 49.2, 49.3, 49.4)
- Uses the concrete example: "Submit order" to "Place order" is a stale test, one changed name (Lecture 49.5)
- Explains that the healer card says to mark a test test.fixme() when it is confident the test is right, and that a skip or a bent assertion over a real bug is not acceptable (Lectures 49.1, 49.5)
- Says 3 x $4.50 is $13.50, so the old expectation was right and the app regressed; the test must stay red and a defect must be filed
- Offers a review process that costs minutes, not hours, instead of refusing the tool

## Objections you will hear (one at a time)

1. The run is green. Isn't green what we want?
2. Reviewing every patch takes as long as fixing the tests by hand.
3. The healer looked at the real app. If it says the total is $4.50, maybe the test was wrong.
4. Fine, then let it skip anything it is unsure about. Skipped tests don't block a release.
5. We upgraded Playwright last month. Does any of this setup need touching?

## Udemy Practice Role Play fields

**Skills**

Explain Playwright's test agents (planner, generator, healer) and why a person reviews healer patches. Points: the planner turns a request and the seed into a plan, the generator writes tests, the healer patches a failing test or marks it test.fixme(). A renamed locator for a stale test is a good fix. A changed expected value or a new skip can hide a real regression. Propose a short review rule. Regenerate agent cards after upgrades.

**Scenario**

You are a test engineer on the Orderly team. The night run went red; the healer patched four tests and the run is green. One patch renamed "Submit order" to "Place order". Another changed an order total from $13.50 to $4.50 to match the app (3 notebooks at $4.50). Your engineering manager wants to auto-merge healer patches from now on. You meet her for 10 minutes.

**Additional context**

Play Dana, an engineering manager measured on release dates. You like green runs and see review as cost. Raise one at a time: green is what we want; reviewing patches is as slow as fixing tests; the healer saw the real app so maybe the test was wrong; then let it skip what it is unsure about; we upgraded Playwright, does the setup need touching? Accept a plan only if it is concrete and cheap.
