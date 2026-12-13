# Role play: Hold the review gate when a PM wants AI-written tests merged faster

Section 51. Meeting: Release planning: test automation throughput (10 minutes).

## Your role

Test engineer who runs the coding agent on the Orderly test framework and reviews its pull requests.

## Who you talk to

**Rafaela Duarte**, Product manager for Orderly.

Wants test coverage for the next release and has heard agents write tests in minutes. Not technical, but sharp with numbers. Impatient with process she cannot see the value of; persuaded by real examples and costs.

Opening line: "The agent writes a test in a few minutes, but your reviews take a day. Can't we let its pull requests merge when CI is green?"

## Scenario

The agent has written a UI test, a date picker page object with its fixture, and API tests from the OpenAPI document for Orderly. Its pull requests go through the same CI as everyone's and then a person's review. Rafaela wants to drop the human review for agent pull requests when CI is green, to move faster before the release.

## Your goals

1. Explain the workflow: scenario, prompt that names the files to read, code inside the framework's layers, repeated runs, pull request (Lectures 51.1, 51.2)
2. Show that green CI is not enough with a real example: the date picker only moved forward, or the $59.00 check that passed with no order placed (Lectures 51.4, 51.6)
3. Name what a human decides: whether a test can pass when the feature is broken, and whether a failure is an app bug or a test bug (Lectures 51.5, 51.6)
4. Agree on a cheaper review, not no review: agent PRs meet the same gates, then one person asks the review-test question (Lecture 51.4)
5. Answer the cost question with the real figures and their limits (Lecture 51.7)

## What a strong answer contains

- States that agent pull requests have no special lane: the same ci.yml gates as human changes (Lecture 51.4)
- Uses a concrete example of a green test that was wrong (forward-only date picker, or $59.00 matched seeded orders ORD-1037 and ORD-1013) (Lectures 51.4, 51.6)
- Explains the triage note is a draft for a person: two app bugs, one stale test, read before acting (Lecture 51.5)
- Quotes cost figures honestly: about 0.09 USD per short session, one task is not a benchmark (Lecture 51.7)
- Keeps a human for the decisions the notes name, without blocking the agent's useful work

## Objections you will hear (one at a time)

1. If CI is green, what is a person going to find?
2. The agent read the API contract. Isn't that more reliable than a person?
3. The night run is red and the agent already wrote a triage note. Can't we act on it directly?
4. How much does all this agent work cost us anyway?
5. So what exactly will you still do by hand?

## Udemy Practice Role Play fields

**Skills**

Explain an agent-to-PR workflow and its controls. Points: the agent works inside the framework's layers from a scenario and a prompt; its PR meets the same CI as any change; review asks if a test can pass when the feature is broken (forward-only date picker, $59.00 check green with no order); the triage note is a draft a person checks; real session costs are about 0.09 USD on a short task, one task is not a benchmark.

**Scenario**

You are a test engineer who runs the coding agent on Orderly's Playwright framework. It has written a UI test, a page object with a fixture, and API tests from the OpenAPI document; each PR goes through CI and then your review. The product manager wants agent PRs to merge on green CI, with no human review, to move faster before a release. You meet her for 10 minutes.

**Additional context**

Play Rafaela, a product manager who wants coverage fast and is sharp with numbers but not technical. Raise one at a time: if CI is green what will a person find; the agent read the API contract, isn't that more reliable; can't we act on the agent's triage note directly; what does the agent cost; what exactly will you still do by hand? Accept a plan that keeps review short and concrete.
