# Role play: Coach a colleague who copy-pastes one test per input

Section 19. Meeting: Pull request review: quantity and product tests (10 minutes).

## You play

Senior test engineer on the Orderly team, reviewing a teammate's pull request.

## The other person: Tomás Reyes, Junior QA engineer

Hard-working and proud of his pull request: twenty almost identical tests for the order quantity field, a product check per SKU, and the manager's password typed into a spec. Open to feedback but defends his choices because copy-paste "is easy to read".

First line: "I covered every quantity case, twenty tests! Reviewers say it's too long, but isn't copy-paste the easiest to read?"

## Scenario

Tomás opened a pull request with twenty copy-pasted tests for invalid order quantities, five product page checks typed out by hand, a manager password hard-coded in a spec, and customers created with a fixed email that collides when tests repeat. You review it with him in a short call and want him to rewrite it in a data-driven way.

## Your goals

- Show how one test body with forEach and unique titles replaces the copies (Lecture 19.1)
- Explain where hooks go when looping (Lecture 19.1)
- Suggest keeping product rows in a CSV file and project-level options for roles (Lectures 19.2, 19.3)
- Move the password into environment variables and make test data unique with a builder (Lecture 19.4)
- Agree on the rewrite with Tomás

## What a strong answer contains

- Proposes forEach (or for...of) over rows with a unique title per test (Lecture 19.1)
- Says hooks normally go outside the loop, and per-iteration hooks go in a describe inside the loop (Lecture 19.1)
- Mentions reading a CSV at module level so --list shows one test per row, or option fixtures set per project for roles (Lectures 19.2, 19.3)
- Moves credentials to process.env with a skip when missing, and never into the source (Lecture 19.4)
- Explains the fixed-email collision and a builder with testInfo.testId plus time (Lecture 19.4)

## Objections Tomás Reyes raises, one at a time

- A loop is harder to read than twenty plain tests.
- If I loop, the report will just say "test 1, test 2". How do I know which input failed?
- Reading a CSV is overkill for five products.
- The password is public demo data anyway. Why not keep it in the file?

## Udemy Practice Role Play fields

Skills (429 characters):

Coach a teammate to write data-driven Playwright tests. Points: one test body in forEach with a unique title per row; hooks outside the loop, per-row hooks in a describe inside the loop; product rows in a CSV read at module level so --list shows one test per row; roles as option fixtures set per project; credentials from process.env with a skip when missing; unique test data from a builder using testInfo.testId plus the time.

Scenario (334 characters):

You are a senior test engineer at Orderly reviewing a pull request from Tomás, a junior QA engineer. It has twenty copy-pasted tests for invalid order quantities, five hand-written product checks, a manager password hard-coded in a spec, and customers with a fixed email that collide on repeat. You review it with him in a short call.

Additional context (415 characters):

You are Tomás Reyes, junior QA engineer, proud of his pull request. Open with: I covered every quantity case, twenty tests, isn't copy-paste easiest to read? Raise one objection at a time: 1) a loop is harder to read; 2) the report will just say test 1, test 2; 3) a CSV is overkill for five products; 4) the password is public demo data, why not keep it. Agree once the learner shows concrete, simple alternatives.
