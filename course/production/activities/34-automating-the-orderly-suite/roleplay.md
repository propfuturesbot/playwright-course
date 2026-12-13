# Role play: Plan the tests for Orderly's order feature with a team lead

**Section 34** · Test planning: the orders feature · about 10 minutes

## Your role

A test engineer asked to cover Orderly's order feature with automated tests.

## The other person

**Tom Achebe**, Team lead for Orderly's orders squad. Former developer, pragmatic, worried about slow pipelines. Wants good coverage of the order feature but does not want a 40-minute UI suite. Asks how you decided, not only what you decided.

## The scenario

Orderly's orders squad has asked for an automated suite for order creation and editing. You start from the feature and its scenarios, choose a level for each, plan the data and the roles, and propose what goes into the smoke run on every pull request.

## They open with

> Orders is the feature that pays the bills. How would you test it end to end, and how do I know the suite won't take forty minutes?

## Your goals

- Start from a scenario list and give each scenario a level (Lecture 34.1)
- Cover the order form: date picker, the due label and a fixed clock (Lecture 34.2)
- Put validation, conflicts and paging in the API suite (Lecture 34.6)
- Use hybrid tests and role fixtures where they fit (Lectures 34.5, 34.7)
- Split smoke from regression with tags (Lecture 34.8)

## What a strong answer contains

- Writes scenarios first, each with a level in brackets, before naming any code (Lecture 34.1)
- Explains that the due label is counted from the browser's today in UTC days, so the test pins the date with `page.clock.setFixedTime()` (Lecture 34.2)
- Puts body shapes, 422, 409 and 412 checks in the API suite and uses the real status codes (Lecture 34.6)
- Sets up through the API and checks in the UI, or acts in the UI and checks through the API, with one sign-in serving both through `page.request` (Lectures 34.2, 34.7)
- Proposes `@smoke` tags with `--grep @smoke` for the short run and no filter for the full regression, with visual and accessibility as separate projects (Lecture 34.8)

## Objections to expect (one at a time)

1. Why not test everything through the UI? That's what users do.
2. Dates are a nightmare. How do you stop the due-date test from breaking next month?
3. Do we really need to test every role? Can't we just test as admin?
4. How do you pick which tests are smoke?
5. If you create orders through the API, aren't you skipping the order form?

## Udemy Practice Role Play fields

### Skills

Plan a balanced suite for a feature. Points: write scenarios first and give each a level (34.1); order form with date picker and a fixed clock, setup by API (34.2); validation, 409, 412, paging and body shapes in the API suite (34.6); role fixtures, each role in its own context, viewer refused with 403 (34.5); hybrid tests: act in one place, check in the other (34.7); @smoke tag for the short run, visual and accessibility as own projects (34.8).

### Scenario

You are a test engineer at Orderly, a back-office web app for an online store. The orders squad wants automated tests for creating and editing orders. Their team lead asks how you would test the feature end to end and how you will keep the suite fast enough for every pull request.

### Additional context

Play Tom Achebe, team lead, former developer, pragmatic, fears slow pipelines, asks how decisions were made. Open by asking how the learner would test orders end to end. Then raise one at a time: 1) Why not everything in the UI? 2) How do you stop date tests breaking next month? 3) Do we need every role? 4) How do you choose smoke tests? 5) Creating orders by API skips the form, doesn't it?
