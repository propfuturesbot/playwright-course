# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Course learners** (manual testers, test engineers, developers) who run Orderly on their own machine and write Playwright
  UI and API tests against it, lecture by lecture. They read every label, role and message as a locator target.
- **The course itself**: every screen is filmed in lectures, so it must look credible as a real company's product
  and stay visually stable between recordings.
- **Personas inside the app**: shoppers who browse and buy, and staff who run the store back office in three roles
  (admin, manager, viewer).

## Product Purpose
Orderly is a fictional online store for workspace and office gear, built as the app under test for the course
"Playwright Test Automation: Basics to Mastery". It must exercise as much of Playwright as possible (forms, tables,
dialogs, frames, uploads, downloads, waiting, network, auth, API) while feeling like a real e-commerce business.
Success: learners recognise it as a real shop, and every lesson's test can be written against it with stable,
accessible locators.

## Positioning
A store built to be tested: every page has deliberate, documented semantics, a per-student isolated workspace with a
reset endpoint, delay and fault switches, and a Playground of teaching pages. Public practice sites are shared,
change without notice, and have no isolation.

## Operating Context
- Runs locally (`npm start`, one port, SQLite) or in CI through Playwright's `webServer`; no external network calls.
- Filmed at 1280x800 and similar desktop sizes; also used on mobile emulation in later lectures.
- Two surfaces: the **storefront** (public landing page, catalog, product pages, cart, checkout, order confirmation,
  sign-in and sign-up) and the **back office** (dashboard, customers, orders, tasks) plus the **Playground** teaching pages.

## Capabilities and Constraints
- Stack: React + Vite + React Router + TypeScript, plain CSS, no UI or CSS framework, no CDN assets or web fonts
  from the network (fonts and images must ship in the repo).
- Existing routes, accessible names, labels, visible texts used by lessons, test ids (`TESTIDS.md`) and API shapes
  must not change. New UI is additive. Page titles keep the form "<Page> · Orderly".
- Catalog: the existing 24 products in four categories (office supplies, furniture, electronics, software), extended
  with images, ratings and stock as needed. Product names in the seed stay as they are.
- Accessibility is product truth: landmarks, one h1 per page, real labels, real buttons and links, ARIA patterns for
  custom widgets. The course teaches `getByRole` first.
- Undecided: payment step realism (a fake card form exists in the Playground frames; checkout uses test data only).

## Brand Commitments
- Name: **Orderly**. Keep it.
- Reference the owner made binding: the AlgoViz site (algoviz.ai) for the style of the sign-in and landing pages.

## Evidence on Hand
No real customers, reviews, press or prices exist: all names, reviews and figures are invented test data and must
look plainly fictional (example.test emails, invented company names). Do not fabricate claims about a real business.

## Product Principles
1. Testable first: semantics and stable names beat visual tricks.
2. Credible, not flashy: it should pass for a real store on camera.
3. Stable over time: visual changes are rare and deliberate, because recordings and screenshots depend on them.
4. Every feature earns its place by teaching a Playwright skill.

## Accessibility & Inclusion
WCAG 2.2 AA contrast and keyboard support on every page; respects reduced motion.
