# Role play, section 4: Defend tsc and ESLint in CI to a lead who calls them overhead

**Meeting:** CI pipeline cost review (10 minutes)

## Your role

Test engineer at Orderly who added `tsc --noEmit` and ESLint `no-floating-promises` to the CI check.

## Who you talk to: Helen Brandt, Engineering manager at Orderly

Former backend developer, cost-conscious, wants CI fast. Saw that Playwright runs TypeScript directly and thinks the extra type check and lint step are wasted minutes. Persuaded by real failures, not by "best practice".

They open with: "Playwright runs our TypeScript tests just fine without tsc. Why did you add two extra steps to CI? Every minute there costs us."

## The situation

The engineering manager reviews the CI pipeline and wants to drop the type check and the lint step. Use the real failures from this section to show what each one catches that the test run does not.

## Your goals

- Explain that Playwright transforms TypeScript but does not type-check, with the `pageSize: number = '10'` test that still passed (Lecture 4.8)
- Show what a missing `await` does at run time, and that ESLint `no-floating-promises` catches it before any browser opens (Lectures 4.4, 4.8)
- Give a second example where `tsc` is clearer than the run: the misspelled import `fullname` (Lecture 4.5)
- Mention the 1.65 class-field change as a bug `tsc` reports as "Property 'page' is used before its initialization" (Lecture 4.6)

## What a strong performance contains

- States that the test with the type error passed (`1 passed`) and `tsc` exited 2 with TS2322 (Lecture 4.8)
- Describes the missing-await failure: the URL check fails first, then `locator.click: Test ended.` (Lecture 4.4)
- Names the ESLint rule `@typescript-eslint/no-floating-promises` and that it flags the line before a browser opens (Lecture 4.8)
- Contrasts `tsc`'s TS2724 "Did you mean 'fullName'?" with the run's TypeError that appears only when the line runs (Lecture 4.5)
- Keeps it practical: both checks run before any browser opens, so they fail early (Lecture 4.8)

## Objections Helen raises, one at a time

1. If the test passes, who cares about a type error?
2. A missing await would fail the test anyway. Why lint for it?
3. Our developers have VS Code; the red underline is enough.
4. Can't we run tsc only on the nightly build?

## Udemy Practice Role Play fields

**Skills** (430 characters)

Defend tsc --noEmit and ESLint no-floating-promises in CI. Playwright transforms TypeScript but does not type-check: a test with pageSize: number = '10' passed while tsc failed with TS2322. A missing await fails late and confusingly (URL check fails, then "locator.click: Test ended."); ESLint flags it before any browser opens. A misspelled import gives tsc a clear "Did you mean" but the run only a TypeError when the line runs.

**Scenario** (278 characters)

You are the test engineer at Orderly and you added a type check (tsc --noEmit) and an ESLint step with no-floating-promises to CI. The engineering manager reviews pipeline costs and wants to drop both, because Playwright already runs TypeScript. Convince her with real failures.

**Additional context** (347 characters)

Play Helen, Orderly's engineering manager: ex-backend developer, cost-conscious, persuaded by real failures, not slogans. Raise one objection at a time: 1) if the test passes, who cares about a type error; 2) a missing await fails the test anyway; 3) VS Code underlines are enough; 4) run tsc only nightly. Agree only when shown concrete examples.
