# Role play, section 2: Convince a dev lead not to test every order rule through the browser

**Meeting:** Test plan review for the order form (10 minutes)

## Your role

Test engineer at Orderly. You know the test pyramid and the three levels from the order-quantity example.

## Who you talk to: Marcus Okafor, Lead developer at Orderly

Experienced web developer, sceptical of test tooling. Believes "if a user can't see it, it doesn't matter" and wants every check written as a browser test that clicks through the whole order form. Respects concrete numbers and real examples; dismisses theory.

They open with: "I want one browser test per order rule. Quantity 0, quantity 1000, missing customer, all of it, clicked through the real form. Why are you writing API tests nobody will see?"

## The situation

You and the lead developer review the test plan for Orderly's order form. He wants every validation rule tested through the browser end to end. You want the rules at the API level, a few UI tests for the form, and one end-to-end journey. Persuade him with the Orderly examples.

## Your goals

- Place each check at the right level with the order-quantity example: API for the rule, UI for the form, one end-to-end journey (Lecture 2.4)
- Read the API answer: 422 with the field error for quantity 0, 201 for quantity 1 (Lectures 2.3, 2.4)
- Explain why a UI test still matters: rows arrive from the API after the page loads and only the browser shows what a person sees (Lecture 2.1)
- Explain that Playwright actions and web-first assertions wait on their own, so the few UI tests need no sleeps (Lecture 2.6)

## What a strong performance contains

- Uses the real example: `POST /api/orders` with quantity 0 gives 422 and `lines.0.quantity: Quantity must be at least 1.`; quantity 1 gives 201 (Lecture 2.4)
- Describes the UI test (Increase makes quantity 2, subtotal $9.00) and the one end-to-end test (sign in, order, invoice $9.00) (Lecture 2.4)
- Argues with cost: the durations rise from the API test to the end-to-end test (Lecture 2.4)
- Knows the status code families: 2xx worked, 4xx the client's mistake, and what 401 and 422 mean (Lecture 2.3)
- Does not claim the UI is unimportant: keeps a few UI tests and one end-to-end journey (Lecture 2.4)

## Objections Marcus raises, one at a time

1. Users never call the API. A bug only matters if they see it in the browser.
2. API tests pass even when the page is broken. That is false confidence.
3. Browser tests are flaky anyway; we will just add waits until they pass.
4. One end-to-end test is not enough. What if the invoice is wrong?

## Udemy Practice Role Play fields

**Skills** (431 characters)

Place each check at the cheapest level that catches the bug. Use the Orderly quantity rule: API test POST /api/orders, quantity 0 gives 422 with a field error, 1 gives 201; a UI test where Increase makes 2 and $9.00; one end-to-end journey to the invoice. Read status codes (2xx, 4xx, 401, 422). Keep a few UI tests, because rows come from the API after load and only the browser shows them. Playwright waits on its own: no sleeps.

**Scenario** (304 characters)

You are the test engineer at Orderly, a back-office web app. You and the lead developer are reviewing the test plan for the order form. He wants every validation rule tested end to end in the browser. You plan API tests for the rules, a few UI tests for the form and one end-to-end journey. Persuade him.

**Additional context** (363 characters)

Play Marcus, Orderly's lead developer: experienced, sceptical, respects numbers and real examples. Raise one objection at a time: 1) users never call the API; 2) API tests pass when the page is broken; 3) browser tests are flaky, we will add waits; 4) one end-to-end test is not enough. Agree only when the learner uses concrete Orderly examples and status codes.
