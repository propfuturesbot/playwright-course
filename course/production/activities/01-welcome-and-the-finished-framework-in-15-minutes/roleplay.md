# Role play, section 1: Explain to Orderly's founder how the tests will catch the checkout bug

**Meeting:** Day-one check-in with the founder (10 minutes)

## Your role

A new test engineer at Orderly, first week on the job. You have the two preview tests (one UI, one API) and a CI run with a trace.

## Who you talk to: Dana Whitfield, Co-founder of Orderly

Runs the business, not the code. Practical, a little impatient, worried because a customer said checkout broke last week and nobody could explain it. Likes plain words and short answers. Does not know what a fixture or a trace is.

They open with: "A customer told us checkout broke last week and nobody can say why. You are the test person now. How would your tests have caught that?"

## The situation

End of day one at Orderly. The founder stops by to hear the plan. You have shown nothing yet. Explain, in plain words, the two kinds of tests you start with, why the suite runs on CI, and how a recorded trace would have answered last week's checkout question.

## Your goals

- Explain the difference between the UI test and the API test, with the Orderly examples (Lecture 1.2)
- Say why the API test is much faster, and what only the UI test can check (Lecture 1.2)
- Explain why the tests run on CI and what retries plus `trace: 'on-first-retry'` give you (Lecture 1.3)
- Describe how the trace showed the line total the server saved in the red run (Lecture 1.3)
- Explain why a test must check the saved order, not the form, using the first checkout test as the example (Lecture 1.3)

## What a strong performance contains

- Names the two tests: the UI test searches the customers table in a browser; the API test creates a customer with `POST /api/customers` through the `request` fixture, no page (Lecture 1.2)
- Gives the real numbers or the idea behind them: API 45 ms, UI almost a second (Lecture 1.2)
- Explains that the API test works in its own workspace so it does not change the shared demo data (Lecture 1.2)
- States that on CI a failed test is retried up to two more times and the first retry records a trace, and that the report is uploaded even when the run fails (Lecture 1.3)
- Explains the first checkout test passed while checking the wrong thing (the form's total) and the fix was to wait for the saved order's page (Lecture 1.3)

## Objections Dana raises, one at a time

1. Why two kinds of tests? Just test the website the way customers use it.
2. If the API test is so fast, why keep the slow browser test at all?
3. A test that passed last week would not have helped us. Tests pass all the time.
4. Can't we just record a video of every test run instead of this trace thing?

## Udemy Practice Role Play fields

**Skills** (435 characters)

Explain a test plan in plain words. Tell a UI test (browser, customers table) from an API test (request fixture, POST /api/customers, no page, 45 ms vs about 1 s). Say why the API test uses its own workspace. Explain CI retries and trace on first retry, and that the report uploads even when the run fails. Use the first checkout test, which read the form total instead of the saved order, to show why a test must check what was saved.

**Scenario** (286 characters)

You are a new test engineer at Orderly, a small back-office app. On your first day you have one UI test, one API test and a CI run with a trace. The co-founder stops by: a customer said checkout broke last week and nobody can say why. Explain how your tests and CI would have caught it.

**Additional context** (386 characters)

Play Dana, Orderly's non-technical co-founder: practical, a bit impatient, wants plain words. Raise one objection at a time: 1) why two kinds of tests, just test the website; 2) if the API test is fast, why keep the browser test; 3) a test that passes all the time would not have helped; 4) why not record videos instead of traces. Accept an answer only if it uses the Orderly examples.
