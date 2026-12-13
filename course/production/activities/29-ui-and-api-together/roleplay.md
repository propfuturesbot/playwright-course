# Role play: Convince a QA lead to seed by API and verify by API

**Section 29** · Pull request review: hybrid UI and API tests · about 10 minutes

## Your role

A test engineer on the Orderly team whose UI suite is slow because every test clicks through its own setup.

## The other person

**Dana Okafor**, QA lead for Orderly. Ten years of manual and UI testing. Believes a test only counts if it does everything a user does, in the browser. Friendly but sceptical of shortcuts, and wants numbers, not opinions.

## The scenario

The Orderly suite takes too long and fails often during setup. You rewrote several tests: data is created through the API in a fixture, the browser signs in through the API, the UI is used only for the behaviour under test, and some results are checked through the API. Your QA lead must approve the pull request and is not convinced.

## They open with

> I saw your pull request. Half the new tests create their data through the API and never touch the form. That is not end to end. Why should I approve it?

## Your goals

- Explain seeding by API in a fixture, with clean-up after `use` (Lecture 29.1)
- Explain why a toast is not proof and the server is checked with `page.request`, which shares the browser session (Lecture 29.2)
- Describe signing in once through the API and reusing it with storage state and a setup project (Lecture 29.3)
- Back the choice of level with measured numbers from the same rules at two levels (Lecture 29.5)
- Say what still needs the UI and keep at least that part in the browser (Lecture 29.6)

## What a strong answer contains

- Names the split: setup and verification by API, only the behaviour under test in the UI (Lectures 29.1, 29.6)
- Uses the 29.2 example: after the Company edit, `page.request.get` reads the stored customer, and `expect.poll` waits for the audit entry instead of a sleep
- Describes 29.3 correctly: `request.storageState({ path })` in a setup project, `storageState` plus `dependencies: ['setup']` in the browser project, the auth file kept out of git under `playwright/.auth/`
- Quotes the 29.5 measurement (API 43 to 91 ms each, UI 254 to 393 ms each) and says numbers on camera must come from a real run
- Agrees that the form itself still needs UI tests, so the change removes repetition rather than coverage

## Objections to expect (one at a time)

1. If the test never fills the form, how do we know the form works?
2. The toast said "Customer saved". Why do you need an extra API call on top?
3. Signing in by API skips the login page. What if login breaks?
4. Is the speed difference real, or a feeling?
5. Who cleans up all that API data? I do not want a polluted database.

## Udemy Practice Role Play fields

### Skills

Defend hybrid tests in review. Points: seed data by API in a fixture and clean up after use (29.1); a toast is not proof, read the stored record with page.request, which shares the browser session, and poll the audit log with expect.poll (29.2); sign in once by API and reuse storage state via a setup project (29.3); quote measured times, API 43-91 ms vs UI 254-393 ms (29.5); keep the UI for the behaviour under test (29.6).

### Scenario

You are a test engineer on Orderly, a small online store's back office. The UI suite is slow because every test clicks through its own setup. Your pull request moves setup and some checks to the API: data is seeded in a fixture, sign-in is one API call, results are read back through the API. Your QA lead, who prefers everything in the browser, must approve it.

### Additional context

Play Dana Okafor, QA lead, ten years of UI testing, friendly but sceptical, wants numbers. Raise one objection at a time and wait for an answer: 1) Without filling the form, how do we know it works? 2) The toast said saved, why an API call too? 3) API sign-in skips the login page. 4) Is the speed gain real? 5) Who cleans up the data? Approve only if the learner gives concrete reasons and keeps UI tests for the form itself.
