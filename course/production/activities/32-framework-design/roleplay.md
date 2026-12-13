# Role play: Describe your test framework's design to a new lead in two minutes

**Section 32** · One-to-one: framework overview for the new lead · about 10 minutes

## Your role

The test engineer who designed the Orderly test framework.

## The other person

**Elena Marsh**, New engineering lead who joined the Orderly team this week. Has led teams that used Screenplay and teams that had one giant base page class. Direct and curious. Wants to understand the design quickly and will challenge any choice that sounds like habit.

## The scenario

A new lead is getting to know the team's code. She asks you, as the framework's designer, to explain its layers, the rules, the import direction and the trade-offs. Forty people will add tests over the next years, against several environments.

## They open with

> I have two minutes before my next meeting. Describe the test framework to me: what are the parts, and what stops it from turning into a mess?

## Your goals

- Name the three pressures: many people, many years, many environments (Lecture 32.1)
- Name the layers and the one rule of each (Lecture 32.2)
- State the import direction and how it is checked (Lecture 32.3)
- Justify page and component objects against helper functions and Screenplay-style tasks (Lecture 32.4)
- Name the failures the design prevents: god page objects, scattered assertions, sleeps, shared state, inheritance chains (Lecture 32.5)

## What a strong answer contains

- Lists the layers in order (config and env, API clients, component and page objects, flows, fixtures, test data, custom matchers, utilities, tests) with one rule each, for example "a flow gets the app into a state and checks nothing" and "only the test asserts" (Lecture 32.2)
- Says a layer may import from layers below it, never above, nothing imports a test, and that the rule is enforced with ESLint `no-restricted-imports` (Lecture 32.3)
- Compares the four shapes of 32.4 (helper function, component object, page object, Screenplay-style task) and says which the framework uses: page objects that compose component objects, each component building its locators from its own root (Lectures 32.4, 32.5)
- Explains composition over inheritance and web-first assertions over sleeps with the Orderly examples (Lecture 32.5)
- Mentions that config is read and checked once, so a bad environment value stops the run with one message (Lecture 32.1)

## Objections to expect (one at a time)

1. Why not Screenplay? My last team swore by it.
2. A BasePage class with all the common methods would save a lot of code. Why don't you have one?
3. Isn't putting every check in the test going to make tests long?
4. Nine layers sounds heavy for a back-office app. Isn't this over-engineered?
5. What would you fix first if you inherited a messy framework?

## Udemy Practice Role Play fields

### Skills

Explain a framework design briefly. Points: it must survive many people, years and environments (32.1); the layers and one rule each: flows check nothing, page objects hold locators and actions, only tests assert (32.2); imports go downward only, nothing imports a test, enforced by lint (32.3); honest trade-offs between page objects, components, tasks and helpers (32.4); the failures it prevents: god objects, scattered assertions, sleeps, shared state, inheritance (32.5).

### Scenario

You are the test engineer who designed the test framework for Orderly, a back-office web app with customers, orders and products. A new engineering lead joined this week and asks you, in a short one-to-one, to describe the design: its layers, rules, import direction and why you chose them. Many people will add tests over the next years.

### Additional context

Play Elena Marsh, new engineering lead, direct and curious, has seen Screenplay and giant base page classes. Ask for the design in two minutes, then challenge one point at a time: 1) Why not Screenplay? 2) Why no BasePage class? 3) Won't all checks in tests make them long? 4) Is nine layers over-engineered? 5) What would you fix first in a messy framework? Accept answers that give a rule and a reason.
