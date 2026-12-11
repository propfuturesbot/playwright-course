# 03 — Demo application for the Playwright (TypeScript) UI + API course

Research date: 2026-12-10. Playwright latest release at time of writing: v1.66.0 (published 2026-12-10, https://github.com/microsoft/playwright/releases).

How facts were gathered:
- GitHub numbers (stars, licence, last commit on the default branch) came from the GitHub REST API on 2026-12-10.
- READMEs and licence files were read directly from the repos.
- Public sites were checked with one HTTP request each on 2026-12-10 (status only, not a reliability study).
- Free-tier limits were read from each vendor's pricing or docs page on 2026-12-10.
- Anything marked **UNVERIFIED** is from general knowledge or a secondary source and was not confirmed on a primary page today.

---

## 1. Recommendation

**Build our own app ("own app"), local-first, and use two public sites plus the GitHub API for specific lectures.**

1. **Main app: purpose-built, MIT-licensed, in the course repo.** One Node process (Express or Hono + SQLite file, React SPA served by the same server), started with `npm start` or `docker compose up`. Each student runs their own copy, so there is no shared data at all. It has a REST API with an OpenAPI spec, token auth, a small GraphQL endpoint, a WebSocket and an SSE feed, a `/api/test/reset` endpoint, and one page per Playwright topic (checklist in section 7).
2. **CI: the same app starts in GitHub Actions through Playwright's `webServer` option.** Standard runners are free for public repos (https://docs.github.com/en/billing/concepts/product-billing/github-actions).
3. **Optional hosted copy on Cloudflare Workers Free** (Workers + static assets + one SQLite-backed Durable Object per student workspace, keyed by the student's API token). It is for students who cannot install Node or Docker, and for the "run against a deployed environment" lecture. It is the only free tier found that allows the use, has no sleep or expiry, and has a hard stop instead of a bill. The course must work without it.
4. **Zero-install fallback: GitHub Codespaces** on the course repo (120 core-hours a month free on personal accounts; https://docs.github.com/en/billing/concepts/product-billing/github-codespaces).
5. **Public sites for single lectures only:**
   - `the-internet` (Sauce Labs, Apache-2.0) for "testing a site you do not control" and odd widgets. Run it locally with Docker for anything that needs to be stable.
   - `demo.playwright.dev/todomvc` and `demo.playwright.dev/api-mocking` for the first hour of the course, since the official docs use them.
   - **GitHub REST API** for the "real-world API with a personal token" lecture, exactly as the Playwright API-testing docs do (https://playwright.dev/docs/api-testing). Each student uses their own account and token, so isolation is built in.

Why not adopt an existing app:
- **Toolshop (practicesoftwaretesting.com)** was the best fit on features, but its licence changed on 2026-03-27 to "private, internal, and non-commercial purposes only" and forbids commercial use and public hosting without written permission. A paid Udemy course needs written permission from Testsmith. Without it, it is out.
- **Cypress Real World App** is MIT, runs locally and has a reset endpoint, but it is Cypress-branded, has no OpenAPI spec, and lacks about half of the UI topics (no upload, download, iframe, popup, drag and drop, i18n, WebSocket).
- **Every hosted public site** fails the isolation requirement or can vanish, change or add bot protection (nopCommerce and OpenCart demos returned 403, both Juice Shop demos and the Vendure demo returned 503 today).
- **No existing app covers the full topic list.** The course would need three or four apps, each with its own setup, and none is under the instructor's control when Playwright adds a feature.

Cost of the recommendation: about 1–2 weeks of build time (a rough estimate, not measured), then small upkeep. In return the course owns its lab: lectures cannot be broken by a third party, new Playwright features get a page on the day they ship, and the app itself is a marketing asset (public repo, public demo).

---

## 2. Comparison table

Legend for coverage: High / Medium / Low against the topic list in the brief. "Last activity" is the last commit on the default branch unless noted.

### 2a. Full apps that can be run locally

| Candidate | Licence | Stars / last activity | Isolation model | UI surface | API surface | Run-locally effort | Hosting cost to instructor | Main risks |
|---|---|---|---|---|---|---|---|---|
| **Own app (proposed)** | MIT (ours) | n/a | Local copy per student; hosted copy = one workspace per token; reset endpoint | High (built per topic) | High: REST + OpenAPI, token auth, GraphQL, WS, SSE | `npm start` or `docker compose up` | $0 local; $0 on Cloudflare Free within limits | Build and upkeep time; must be kept simple |
| cypress-io/cypress-realworld-app (RWA) | MIT | 5,921 / 2026-10-07 | Local copy; lowdb JSON file, reseeded on start; `backend/testdata-routes.ts` seed route | Medium: login, sign-up, forms, lists, notifications, date-range filter, responsive. No upload, download, iframe, popup, drag and drop, i18n | Medium: REST with cookie session (passport-local), GraphQL for bank accounts. No OpenAPI, no bearer token | `yarn` + `yarn dev` (Yarn Classic only; ports 3000/3001). No Dockerfile in repo root | $0 (local only; no official hosted demo) | Cypress branding and logo throughout; Node/Yarn version pinning; app is built to teach Cypress |
| realworld-apps/realworld (Conduit; formerly gothinkster/realworld) | MIT | 84,442 / 2026-11-20 | Local copy of any implementation; hosted demo says "real accounts can't see each other" (README) | Low–Medium: login, article CRUD, tags, feed pagination, follow, favourite. No upload, dialogs, iframes, drag and drop, dates | Medium–High: clean REST, JWT, OpenAPI spec in repo (`specs/api/openapi.yml`), Hurl test suite | Varies by implementation; only two backends listed as spec-compliant (Nitro+Prisma+Zod, Django Ninja) | $0 | Thin UI; many implementations are stale (gothinkster/node-express example last pushed 2024-05); hosted demo terms and reset schedule UNVERIFIED |
| testsmith-io/practice-software-testing (Toolshop) | **Custom non-commercial, all rights reserved** (changed 2026-03-27) | 214 / 2026-11-26 | Local copy via Docker; hosted site is shared | High: shop, cart, checkout, admin role, filters, sort, pagination, slider, invoices (PDF), "with bugs" build, mobile app | High: REST, Swagger at `/api/documentation`, JWT | `docker compose up -d` (about 1.5 GB of images; Angular + Laravel + MariaDB) | $0 local | **Licence forbids commercial use and public hosting without written permission**; heavy stack; hosted data shared |
| juice-shop/juice-shop | MIT | 14,730 / 2026-12-08 | Local copy; SQLite, data resets on restart (UNVERIFIED on README, long-standing behaviour) | Medium–High: login, register, 2FA, basket, checkout, file upload, captcha, i18n, socket.io notifications | Medium: REST, `swagger.yml` in repo, JWT | `docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop` | $0 local; official demo says not for your own use and has no uptime promise | Intentionally insecure and gamified (challenge popups); teaches the wrong look for an enterprise framework; demo instances returned 503 today |
| mwinteringham/restful-booker-platform | GPL-3.0 | 179 / 2026-11-26 | Local copy; hosted site shared, admin/password | Medium: booking form, admin CRUD, messages, branding form, calendar | Medium: several REST services, token cookie | `bash build_locally.sh` needs JDK 26, Maven, Node 24; `docker-compose.yml` present | $0 | Heavy toolchain for beginners; GPL if vendored and modified; hosted reset interval UNVERIFIED |
| saucelabs/the-internet | Apache-2.0 | 921 / 2026-12-07 | Local copy via Docker; hosted users API with unique usernames, users expire after 1 hour | High for widgets (see 3.3), but each is a separate toy page, not one application | Low: small users/sessions API, slow/failing JSON endpoint, SSE, WebSocket echo. No OpenAPI | `docker build -t the-internet . && docker run -p 5000:5000 the-internet` (Ruby) | $0 | Not a business app, so no realistic POM, roles or data flows; hosted on Heroku by Sauce Labs |
| saucelabs/sample-app-web (saucedemo) | MIT | 46 / 2026-12-06 | State is per browser (no backend) | Low–Medium: login with user personas, inventory sort, cart, checkout | None | `npm install` + `npm run start` (Node >= 24.9) | $0 | No API at all; tiny |
| parasoft/parabank | Apache-2.0 | 65 / 2026-12-09 | Local copy; hosted site shared | Medium: register, login, accounts, transfers, bill pay | Medium: REST and SOAP, WADL/Swagger (Swagger UNVERIFIED) | Tomcat/Docker (Java) | $0 | Dated JSP UI; hosted data is shared and often wiped by other users (UNVERIFIED) |
| OrangeHRM (orangehrm/orangehrm) | GPL-3.0 | 1,165 / 2026-11-20 | Hosted demo shared (Admin/admin123, UNVERIFIED today); local needs PHP + MySQL | High: tables, filters, date pickers, upload, roles | Low for students: API not designed for external token use (UNVERIFIED) | Docker with MySQL; several minutes | $0 | Heavy; hosted demo is slow and shared; other students change data and language |
| OpenCart / nopCommerce | GPL-3.0 / NPL (AGPL-3.0 + attribution) | 8,251 / 10,192; both active | Local only; hosted demos returned **403** to a plain request today | High storefront + admin | Medium | PHP+MySQL / .NET+SQL Server | $0 | Bot protection on demos; heavy; licences awkward to vendor |
| Medusa / Saleor / Vendure / Spree | MIT (+enterprise parts) / BSD-3 / GPL-3.0 or commercial / BSD-3 | 37,737 / 23,650 / 8,647 / 15,884; all active | Local only | Medium–High | High (Saleor and Vendure are GraphQL) | Multi-service Docker, Postgres, Redis; 2 GB+ | $0 local | Far too heavy for beginners; fast-moving UIs break recorded lectures; Vendure demo 503 today |
| Kanboard / Wekan / Planka / Vikunja / Focalboard | MIT / MIT / Planka Community License (custom) / AGPL-3.0 / AGPL or MIT-compiled | 10,001 / 21,188 / 12,746 / 6,334 / 26,577 (Focalboard last commit 2025-06) | Local only; try.vikunja.io is shared | Medium: boards, drag and drop, dates, uploads | Medium: Vikunja has REST + OpenAPI + token (UNVERIFIED detail); Kanboard is JSON-RPC | Docker | $0 | Good drag-and-drop target, weak on everything else; AGPL and custom licences |
| ServeRest/ServeRest | none stated in repo metadata | 932 / pushed 2026-12-10 | Hosted shared; local via npx/Docker (UNVERIFIED) | None (API only) | Medium: REST shop, Swagger | `npx serverest` (UNVERIFIED) | $0 | Docs in Portuguese; no licence file detected, so reuse rights unclear |
| bondar-artem/pw-practice-app | MIT | 291 / pushed 2026-01-27 | Local copy | Medium: ngx-admin widgets (forms, date pickers, tables, tooltips, toasts) | None | `npm install` + `npm start` (Angular 14) | $0 | It is the lab of a competing Udemy Playwright course; Angular 14 is old; no backend |

### 2b. Hosted-only practice sites and APIs

All of these share one failure mode: the instructor does not control them. Today's HTTP status is in brackets.

| Candidate | Licence / owner | Isolation | UI | API | Risks |
|---|---|---|---|---|---|
| saucedemo.com [200] | MIT source (above) | Per browser; no server state | Low–Medium | None | No API; small |
| practicesoftwaretesting.com [200] | Non-commercial licence | Shared accounts and data | High | High, Swagger | Licence; shared data; versions v1–v5 can change |
| automationexercise.com [200] | Closed | Sign-up per user, shared catalogue | Medium | Low: an "API list" of simple endpoints | Ads and overlays (UNVERIFIED today); no reset |
| the-internet.herokuapp.com [200] | Apache-2.0 source | Mostly stateless; users API needs unique names | High widgets | Low | Shared host; "many test runs share the site" (README) |
| demoqa.com [200] | Closed (Toolsqa) | Shared | Medium–High widgets, bookstore | Low–Medium (bookstore API with Swagger, UNVERIFIED) | Ads, slow pages, flaky (UNVERIFIED today) |
| uitestingplayground.com [200] | Apache-2.0 source (Inflectra, 58 stars, last commit 2026-06-26) | Stateless | Medium: pitfalls (dynamic id, AJAX delay, overlapped element, shadow DOM) | None | Small; good for one "auto-waiting" lecture |
| practice.expandtesting.com [200] | Closed | Sign-up per user for Notes app | High: ~50 widget pages incl. shadow DOM, upload, download, iframe, windows, drag and drop, OTP login | Medium: Notes API and Practice API with Swagger | Ads (UNVERIFIED today); no terms found; can change without notice |
| demoblaze.com [200] | Closed (BlazeMeter) | Sign-up per user | Low | None documented | Uses native `alert()` for everything (UNVERIFIED today) |
| parabank.parasoft.com [200] | Apache-2.0 source | Shared DB, anyone can "clean" it | Medium | Medium | Data wiped by other users (UNVERIFIED) |
| restful-booker.herokuapp.com [201 on /ping] | GPL-3.0 source | **Shared; resets every 10 minutes** (site text) | None | Medium: CRUD + token, deliberate bugs | Collisions between students; bugs are intentional |
| automationintesting.online [200] | GPL-3.0 source | Shared, one admin login | Medium | Medium | Shared data; reset interval UNVERIFIED |
| opensource-demo.orangehrmlive.com [200] | GPL-3.0 source | Shared admin | High | Low | Slow; other users change data |
| demo.opencart.com [403], demo.nopcommerce.com [403] | see above | Shared | High | — | Bot protection blocks automation |
| demo.saleor.io [200, 15 s], demo.spreecommerce.org [200], demo.vendure.io [503] | see above | Shared | Medium | GraphQL | Slow, unstable, vendor marketing sites |
| demo.playwright.dev/todomvc, /api-mocking, /svgomg, /movies [200] | Microsoft | Per browser (localStorage) | Low | None (api-mocking page calls a fruit API meant to be mocked) | Tiny, but stable and used in the official docs (https://playwright.dev/docs/mock) |
| thinking-tester-contact-list.herokuapp.com [200] | Closed, "Copyright 2021 Kristin Jackvony" | **Sign-up per user; each user sees only their own contacts** (UNVERIFIED today, from prior knowledge) | Low: login, sign-up, contact CRUD | Medium: REST + bearer token, Postman docs | Home page says "The database will be purged as needed to keep costs down"; free Heroku-style hosting can end |
| demo.realworld.show + api.realworld.show [200] | MIT source | README: "demo accounts are provided, and real accounts can't see each other" | Low–Medium | Medium–High, OpenAPI | Reset schedule, rate limits and terms UNVERIFIED |
| conduit.bondaracademy.com + conduit-api.bondaracademy.com [200] | Bondar Academy | Sign-up per user, shared feed | Low–Medium | Medium | Belongs to a competing course |
| rahulshettyacademy.com/client [200] | Rahul Shetty Academy | Sign-up per user | Medium | Medium | Belongs to a competing course |
| demo.applitools.com [200] | Applitools | Static | Low: fake bank login + dashboard; `index_v2.html` has visual bugs | None | Good for one visual-regression demo only |
| globalsqa.com XYZ Bank [200] | Closed | Per browser (localStorage, UNVERIFIED) | Low: AngularJS | None | AngularJS-era markup; ads on the parent site |
| DummyJSON [200] | MIT, 3,005 stars, last commit 2026-09-10 | Stateless; writes are simulated (UNVERIFIED on docs page today) | None | Medium: auth with access + refresh tokens, `?delay=` up to 5000 ms | Nothing persists, so no "create then read back" tests |
| ReqRes [200] | Commercial product now | Public API "stores no data", rate-limited per IP; free account gives an API key and collections | None | Medium | Has become a paid product (commercial licence "from £2,500 a year"); free limits not stated on the home page |
| JSONPlaceholder [200] | MIT, repo last pushed 2024-07 | Stateless, fake writes | None | Low | No auth; nothing persists |
| Swagger Petstore v2 / v3 [200] | Apache-2.0 | Shared, anyone can write | None | Medium, OpenAPI | Shared data full of junk; good only to show reading an OpenAPI spec |
| gorest.co.in [200] | Closed | Token per user; data shared and reset daily (UNVERIFIED) | None | Medium: REST + GraphQL | Third-party, can vanish |
| **GitHub REST API** [200] | GitHub terms | **Per user: own account, own token, own repo** | GitHub UI (do not automate the login) | High: real production API, OpenAPI published | Rate limits per token; students need a GitHub account; never automate github.com UI heavily |

---

## 3. Notes on the main candidates

### 3.1 Cypress Real World App
- Repo: https://github.com/cypress-io/cypress-realworld-app — MIT, 5,921 stars, last commit on default branch 2026-10-07.
- Stack (README + package.json): React 18, MUI 5, XState, Express, lowdb JSON file, passport-local with express-session, GraphQL (`graphql-http`), Vite.
- Run: `yarn` then `yarn dev`; frontend on 3000, API on 3001. Yarn Classic only ("not compatible with Yarn Modern"). No Dockerfile at the repo root.
- Data: "The database is reseeded each time the application is started"; `backend/testdata-routes.ts` exposes a seed route used between tests. All seeded users share the password `s3cret`.
- Missing for our topic list: OpenAPI, bearer tokens, file upload and download, iframes, popups, drag and drop, i18n, WebSocket or SSE, shadow DOM.
- Why it lost: branding and gaps. It would still need a second and third app, and students would be learning Playwright on an app whose README says it exists to "demonstrate real-world usage of Cypress".

### 3.2 Toolshop (practice-software-testing)
- Repo: https://github.com/testsmith-io/practice-software-testing — 214 stars, last commit 2026-11-26. Angular + Laravel + MariaDB, Swagger at `/api/documentation`, five "sprint" versions, a "with bugs" build, and a mobile app.
- Run: `docker compose up -d` ("up to 5 minutes" first time, "All images together are less than 1,5 GB"). Reset: `php artisan migrate:fresh --seed` inside the container.
- **Licence (LICENSE file, commit dated 2026-03-27 "added license"):** "Permission is granted to view, copy, and run this software for private, internal, and non-commercial purposes only." It forbids, without written permission, to "use this software or derivative works for any commercial purpose" or to "host, publish, distribute, or make available any public copy". The README repeats this.
- Why it lost: licence. If the owner (Roy de Kleijn, Testsmith) grants written permission, it becomes the strongest ready-made option and is worth one email. Even then the hosted site is shared, so students would need Docker.

### 3.3 the-internet (Sauce Labs)
- Repo: https://github.com/saucelabs/the-internet — Apache-2.0, 921 stars, last commit 2026-12-07 (VERSION 0.90.10). The old `tourdedave/the-internet` now redirects here; the README says it "is now wholly owned by Sauce Labs Inc."
- It has been extended a lot. Pages now include: shadow DOM (also nested and closed roots), advanced iframes (cross-origin, inside shadow DOM), native `<dialog>`, JavaScript alerts, multiple windows, file upload (input and drag and drop), downloads (also Blob and data URL), date and time pickers, drag and drop, pointer events, toasts, virtualized list, infinite scroll, sortable tables, autocomplete, geolocation, browser permissions, locale and time zone, responsive layout, visual differences switched by URL, slow and failing API (429/500 with retry), Server-Sent Events, WebSocket echo, multi-user chat, two-factor login, basic and digest auth, accessibility issues page, cookie consent.
- It has a small users API for test setup: `POST /api/users`, `DELETE /api/users/:username`, `POST /api/sessions` (returns the session cookie). "Users expire 1 hour after they are created… Use a unique username in each test… as many test runs share the site."
- Run locally: `docker build -t the-internet . && docker run -p 5000:5000 the-internet`.
- Why it is a supplement and not the main app: every page is a separate toy. There is no business domain, no roles, no data model, no OpenAPI, so it cannot carry a page-object and fixture architecture or realistic API tests.

### 3.4 RealWorld / Conduit
- Repo moved: `gothinkster/realworld` now resolves to https://github.com/realworld-apps/realworld — MIT (Thinkster 2021, c4ffein 2026), 84,442 stars, last commit 2026-11-20.
- README: hosted API at https://api.realworld.show "no API keys required — demo accounts are provided, and real accounts can't see each other"; Angular frontend at https://demo.realworld.show. OpenAPI spec and a Hurl test suite are in the repo (https://docs.realworld.show/specifications/backend/introduction/).
- Only two backends are listed as passing the spec suite. The classic `gothinkster/node-express-realworld-example-app` was last pushed 2024-05-01 and has no licence in repo metadata.
- Why it lost: the UI is a blog with login, an editor and a feed. It is fine for API lectures, thin for UI lectures.

### 3.5 OWASP Juice Shop
- Repo: https://github.com/juice-shop/juice-shop — MIT, 14,730 stars, last commit 2026-12-08. Express, Sequelize + SQLite, Angular frontend, socket.io, i18n, multer (upload), otplib (2FA), svg-captcha, swagger-ui-express (from package.json).
- Run: `docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop`.
- Demo instance: users are "not supposed to use this instance for your own hacking endeavours" and there is no guaranteed uptime; both demo hosts returned 503 today.
- Why it lost: it is deliberately broken and gamified. Students would see score-board popups and insecure patterns while learning to build an enterprise framework. It is the easiest full app to start, so it is a reasonable optional exercise.

### 3.6 restful-booker and restful-booker-platform
- https://github.com/mwinteringham/restful-booker — GPL-3.0, 223 stars, last commit 2026-10-23. Hosted API "resets itself every 10 minutes" and is "loaded with a bunch of bugs" (https://restful-booker.herokuapp.com/).
- https://github.com/mwinteringham/restful-booker-platform — GPL-3.0, 179 stars, last commit 2026-11-26. Needs "JDK 26 or higher", Maven 3.9.14, Node 24.14.1 to build locally.
- Why they lost: shared hosted data with a 10-minute wipe causes collisions for thousands of students; the local build is too heavy for a TypeScript course.

### 3.7 Playwright's own material
- `microsoft/playwright/examples` holds: `github-api`, `mock-battery`, `mock-filesystem`, `svgomg`, `todomvc`, `webauthn` (https://github.com/microsoft/playwright/tree/main/examples). `microsoft/playwright-examples` is archived (last push 2025-10-20).
- The API-testing guide uses `baseURL: 'https://api.github.com'` with `Authorization: token ${process.env.API_TOKEN}`, creates an issue through the API and checks it in the browser, and the reverse (https://playwright.dev/docs/api-testing).
- The mocking guide uses https://demo.playwright.dev/api-mocking (https://playwright.dev/docs/mock).
- Use: opening lectures and the GitHub API lecture. Too small for the main app.

### 3.8 Other finds from the search
- GitHub search for "playwright practice app" returns mostly forks of `bondar-artem/pw-practice-app` (MIT, 291 stars), the Angular 14 ngx-admin fork used by a competing Udemy course. That shows the accepted pattern in this market: **the course ships its own app in a repo and students run it locally.**
- Curated list: https://github.com/BMayhew/awesome-sites-to-test-on (1,126 stars, updated 2026-12-02). Newer entries worth knowing: `takeyaqa/hotel-example-site` (MIT, client-side data, static, 33 stars), `jecfish/coffee-cart` (MIT, last push 2024-12), `abhivaikar/PlayPI` (MIT; REST, GraphQL, gRPC and WebSocket playground, local only, last push 2025-01), `grafana/quickpizza` (Apache-2.0, active), playwright-playground.com (41 graded exercises, closed).
- None of them covers UI and API together with isolation.

---

## 4. Build our own: two architectures

### 4a. Local-first (recommended baseline)

One repo, one command.

- **Server:** Node 22+, Hono or Express, SQLite through `better-sqlite3` or Node's built-in `node:sqlite` (no native build step is a real advantage for students on Windows; confirm the built-in module's status in the chosen Node version — UNVERIFIED).
- **Frontend:** React + Vite SPA, built once and served as static files by the same server. One port, no CORS. Avoid Next.js here: the framework changes quickly and adds nothing a test target needs.
- **Start:** `npm ci && npm start` (seeds the database on first run). `docker compose up` as the alternative. A published image on GitHub Container Registry lets students skip the build.
- **In tests:** `webServer: { command: 'npm start', url: 'http://localhost:3000/api/health', reuseExistingServer: !process.env.CI }` (https://playwright.dev/docs/test-webserver).
- **Isolation:** complete. Each student, and each CI run, has its own database file.
- **Parallel-test isolation inside one student's run:** each worker signs up its own workspace (tenant) through the API in a worker-scoped fixture. This is itself a core lecture.

What it gives up: students must install Node (they need it for Playwright anyway) and keep a terminal running. No "real deployed environment" feel unless the hosted copy exists.

### 4b. Hosted on a free edge runtime, per-token workspace

- **Static SPA** served by Cloudflare Workers static assets.
- **API** on a Worker. Sign-up creates a workspace and an API token. Every request is routed to **one SQLite-backed Durable Object per workspace**, so each student's data is a separate small database. WebSocket and SSE come from the same object.
- **`POST /api/test/reset`** wipes and reseeds only the caller's workspace.
- A scheduled job deletes workspaces idle for N days.

What it gives up, compared with local:
- A second runtime to support (Workers is not Node; keep the app on Hono with a thin storage interface so the same route code runs on both).
- Daily quotas shared by all students (see 5.1). A busy launch week could hit the 100,000 requests/day cap, after which the site returns errors until 00:00 UTC.
- Clock and fault-injection features that need server control are harder to expose safely.
- File uploads need R2 or must be kept small and stored in the object.

### 4c. Static SPA + in-browser database only (GitHub Pages, MSW or service worker "backend")

- Isolation is perfect and hosting is free and unlimited in practice.
- **It gives up real API testing.** Playwright's `request` fixture talks HTTP from Node, not from the page, so a service-worker backend is invisible to it. There would be no token auth over the wire, no UI/API hybrid tests, no OpenAPI contract tests, no real WebSocket.
- It is also awkward for network-mocking lectures, because Playwright routing and service workers interact (https://playwright.dev/docs/service-workers).
- Verdict: not enough on its own. A static build of the SPA pointed at the hosted API is fine.

### 4d. Recommended shape

Local-first (4a) is the product. The hosted copy (4b) is the same code deployed as a convenience. Keep both honest with one conformance test suite that runs against either base URL in CI. That suite doubles as the course's reference solution.

---

## 5. Free hosting tiers (read 2026-12-10)

| Platform | Free limits (source) | Sleep / expiry | Commercial or course use | Fit |
|---|---|---|---|---|
| **Cloudflare Workers Free** | 100,000 requests/day, 10 ms CPU per request, 50 subrequests, 100 Workers per account; static assets 20,000 files, 25 MiB each. Over the daily limit: Error 1027 (https://developers.cloudflare.com/workers/platform/limits/) | None. Hard daily cap, resets 00:00 UTC, no bill | No restriction found in the docs read; the Developer Platform service terms were **not** read, so UNVERIFIED | **Best** |
| Cloudflare Durable Objects (Free) | SQLite-backed objects only. 100,000 requests/day, 13,000 GB-s/day, 5 million rows read/day, 100,000 rows written/day, 5 GB storage. Incoming WebSocket messages count at 20:1 (https://developers.cloudflare.com/durable-objects/platform/pricing/) | None | as above | **Best for per-student data** |
| Cloudflare D1 (Free) | 5 million rows read/day, 100,000 rows written/day, 5 GB, 10 databases. Over the limit: queries return errors until 00:00 UTC (https://developers.cloudflare.com/d1/platform/pricing/) | None | as above | Good, but one shared DB with a tenant column; Durable Objects isolate better |
| Vercel Hobby | 100 GB transfer, 1,000,000 function invocations, 4 CPU-hours a month; exceeding a limit can pause the feature for 30 days (https://vercel.com/docs/plans/hobby) | None | **Not allowed.** Terms: "You shall only use the Services under a Hobby plan for your personal or non-commercial use" (https://vercel.com/legal/terms) | Ruled out for a paid course; Pro is $20/user/month |
| GitHub Pages | Site up to 1 GB, soft 100 GB/month bandwidth, soft 10 builds/hour (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | None | "not intended for or allowed to be used as a free web-hosting service to run your online business"; e-commerce and commercial SaaS excluded. A free course lab is a grey area: host docs here, not the product | Static only; fine for docs and a static SPA build |
| Render Free | 750 instance hours/month per workspace; no persistent disk; one free Postgres of 1 GB (https://render.com/docs/free) | **Spins down after 15 minutes idle, about one minute to wake; free Postgres expires after 30 days** | "Do not use them for production applications" | Poor: cold starts fail tests, data expires |
| Railway | Free plan: $5 of usage a month, no card; 0.5 GB RAM, 1 vCPU, 0.5 GB volume per service. Hobby: $5/month including $5 usage (https://docs.railway.com/reference/pricing/plans) | Apps "can sleep when idle" | Not stated on the page | Possible for a small always-on Node + SQLite app, but $5 of usage is easy to exceed with thousands of students; no hard isolation |
| Fly.io | Free plan: "$1 of credit to start" and, with a card, $5 of usage a month; up to 3 Machines. shared-cpu-1x 256 MB is $2.19/month; volumes $0.15/GB/month (https://docs.fly.io/about/pricing) | Machines can auto-stop | Not stated | Near zero, not zero; a card is on file, so a traffic spike is a bill |
| Supabase Free | 2 active projects, 500 MB database, 5 GB egress, 500,000 edge function invocations, Realtime 200 concurrent connections (https://supabase.com/pricing) | **Projects pause after 1 week of inactivity** | No restriction on the page | Usable as a database; not needed if Durable Objects are used |
| Neon Free | 100 projects, 100 CU-hours per project per month, 1 GB per project (20 GB total), 10 branches, 5 GB egress per project (https://neon.com/pricing) | Compute suspends after 5 minutes idle (wakes on request) | Not stated on the page | Good Postgres if wanted; still needs an API host |
| Turso Free | 100 databases, 5 GB, 500 million rows read and 10 million rows written a month (https://turso.tech/pricing) | None stated | Not stated on the page | Good SQLite-over-HTTP; 100 databases is not enough for database-per-student |
| Deno Deploy Free | 1M requests/month, 20 GiB egress, 10 CPU-hours, KV 1 GiB (https://deno.com/deploy/pricing) | — | "For personal use and smaller projects" | **Avoid: the pricing page carries the banner "Deno Deploy will be sunset in April 2027"** |
| GitHub Codespaces | 120 core-hours and 15 GB-month storage per month on GitHub Free personal accounts (https://docs.github.com/en/billing/concepts/product-billing/github-codespaces) | Per student | Each student uses their own quota | **Best zero-install fallback**; costs the instructor nothing |
| GitHub Actions | Standard runners free for public repos; $12/month of included compute on GitHub Free for private repos (https://docs.github.com/en/billing/concepts/product-billing/github-actions) | — | — | CI for the course repo and student forks |

### 5.1 Does the Cloudflare free tier hold for "thousands of students"?

Rough sizing, as an estimate only:
- A full run of a 150-test suite against the hosted app is roughly 3,000–6,000 HTTP requests if static assets are also served by the Worker. Static asset requests on Workers are free and unmetered according to Cloudflare's static-assets documentation — **UNVERIFIED today**; if true, only API calls count, roughly 1,000–2,000 per run.
- At 100,000 Worker requests a day, that is about 50–100 full suite runs a day. That is fine for "try it in the browser" and occasional runs, and not enough if every student runs every test against the hosted copy.
- Therefore: hosted is for exploration and one deployment lecture; test runs happen locally or in CI. Add a per-token rate limit and state this in the course.
- If the course outgrows it, Workers Paid is $5/month (UNVERIFIED today; price not shown on the pages fetched).

---

## 6. What each isolation model gives up

| Model | Collisions | API tests | CI | Student effort | Instructor cost |
|---|---|---|---|---|---|
| Local `npm start` / Docker | None | Full | `webServer` starts it | Node install (already needed) | $0 |
| Codespaces | None | Full | n/a | Click a button | $0 |
| Hosted, workspace per token | None between students; a student's parallel workers need one workspace each | Full | Works, but uses shared quota | None | $0 within limits |
| Static SPA + browser database | None | **None** (no server) | Trivial | None | $0 |
| Shared public site | **Yes** | Depends | Depends on a third party | None | $0, no control |

---

## 7. Feature checklist for the own-built app, mapped to Playwright topics

Suggested domain: a small **team workspace / back-office app** ("orders, customers, products, tasks"). It needs tables, forms, roles, files, dates and live updates without looking like a toy. Keep the visual design plain and stable, since every pixel change breaks recorded lectures and snapshot baselines.

### 7.1 Platform and test-support features

| Feature | Playwright topic |
|---|---|
| Sign-up creates a workspace (tenant) with seed data and returns an API token | Worker-scoped fixtures, parallel isolation, test data strategy |
| `POST /api/test/reset` (reseed caller's workspace), `POST /api/test/seed` (named scenarios), `DELETE /api/test/workspace` | `beforeEach` hooks, fixtures, global setup and teardown |
| `GET /api/health` | `webServer.url`, readiness checks |
| Cookie session for the UI and bearer token for the API; `POST /api/auth/login` sets the cookie | `storageState`, setup projects, API login reused in the browser (https://playwright.dev/docs/auth) |
| Roles: admin, manager, viewer; a page that looks different per role | Multi-role tests, several contexts in one test |
| Optional TOTP second factor with a documented test secret | Advanced auth, generating codes in tests |
| Session expiry after N minutes with a "you were signed out" dialog | `page.clock`, time travel (https://playwright.dev/docs/clock) |
| OpenAPI 3.1 document at `/api/openapi.json` plus Swagger UI | API testing, schema validation, typed clients generated from the spec |
| REST with pagination, sorting, filtering, ETag / `If-Match`, 409 and 422 errors, idempotency key | `APIRequestContext`, negative tests, custom matchers |
| Small GraphQL endpoint over the same data | GraphQL requests, mocking by operation name |
| Fault and delay switches per workspace (e.g. header `x-orderly-delay: 2000`, `x-orderly-fail: 500`), accepted only on `/api` | Auto-waiting, retries, `expect.poll`, `toPass`, flaky-test triage |
| Deterministic seed (fixed IDs, names, dates) and a "freeze server time" test switch | Stable assertions, visual tests, clock |
| `data-testid` on some elements only, good ARIA on most, and one deliberately bad page | Locator strategy, `getByRole` first, `getByTestId` as fallback |
| Version endpoint and a feature flag that changes one page | Projects per environment, tags, `test.skip` conditions |

### 7.2 UI pages

| Page or widget | Playwright topic |
|---|---|
| Login, sign-up, forgot password (email shown in an in-app "mailbox" page) | Forms, auth, multi-page flows |
| Customers table: server-side sort, filter, pagination, row selection, bulk actions, column chooser | Locators in tables, `filter({ hasText })`, `nth`, list assertions |
| Virtualized list of 10,000 rows and an infinite-scroll feed | Scrolling, `scrollIntoViewIfNeeded`, waiting for lazy content |
| Create / edit forms with every input type: text, number, select, multi-select, custom combobox (ARIA), radio, checkbox, switch, slider, rich-text editor, autocomplete | `fill`, `selectOption`, `check`, `press`, `pressSequentially`, keyboard |
| Client and server validation, with inline errors and an error summary | Assertions, `toHaveAttribute('aria-invalid')`, negative flows |
| Date picker (custom calendar), native date input, date-range picker, time-zone aware "due in 3 days" labels, countdown timer | `page.clock`, `timezoneId`, `locale` (https://playwright.dev/docs/emulation) |
| File upload: input, drag-and-drop zone, multiple files, size limit error; avatar image preview | `setInputFiles`, file chooser event, buffers |
| Downloads: CSV export, PDF invoice, Blob download, download behind auth | `waitForEvent('download')`, reading file content (https://playwright.dev/docs/downloads) |
| Dialogs: native `alert` / `confirm` / `prompt`, `beforeunload`, HTML `<dialog>` modal, nested modal, drawer | `page.on('dialog')`, modal locators, focus trap checks (https://playwright.dev/docs/dialogs) |
| Toasts that disappear, plus a persistent notification centre | Auto-waiting, web-first assertions, race conditions |
| Kanban board with HTML5 drag and drop and a pointer-events sortable list | `dragTo`, manual mouse steps (https://playwright.dev/docs/input) |
| Embedded iframe: same-origin "payment form", cross-origin widget, nested frames, iframe inside shadow DOM | `frameLocator` (https://playwright.dev/docs/frames) |
| "Open invoice in new tab", OAuth-style popup login, `window.open` help page | `context.waitForEvent('page')`, popups (https://playwright.dev/docs/pages) |
| Web components: open shadow root, nested shadow roots, one closed shadow root, slots | Shadow DOM piercing and its limit |
| Live dashboard: WebSocket order feed, SSE notifications, a two-user chat or presence indicator | `page.routeWebSocket`, `WebSocketRoute`, two contexts in one test (https://playwright.dev/docs/api/class-websocketroute) |
| Slow dashboard: skeletons, spinners, a 5-second report, a polling status badge, optimistic update with rollback | Auto-wait, `waitForResponse`, `expect.poll`, timeouts |
| Third-party-like calls from the page: exchange-rate widget, weather widget, analytics beacon | `page.route`, `route.fulfill`, `route.fetch` + patch, HAR record and replay, blocking requests (https://playwright.dev/docs/mock) |
| Hover menus, tooltips, context menu, keyboard shortcuts, copy to clipboard | `hover`, `click({ button: 'right' })`, permissions, clipboard |
| Geolocation "nearest warehouse", notification permission prompt, dark mode, reduced motion, offline banner | `geolocation`, `permissions`, `colorScheme`, `reducedMotion`, `setOffline` |
| i18n: English, German, one right-to-left language, locale-formatted numbers, dates and currency | `locale` per project, text locators vs role locators |
| Responsive layout: sidebar becomes a hamburger menu, table becomes cards, touch-only swipe action | Device projects, `isMobile`, `hasTouch`, `tap` |
| Visual-regression page: stable component gallery, plus `?bug=1..n` switches that introduce small visual changes; a chart on canvas and one in SVG | `toHaveScreenshot`, masks, `maxDiffPixels`, `stylePath` (https://playwright.dev/docs/test-snapshots) |
| Accessibility: one clean page and one page with known problems; proper landmarks, headings and names elsewhere | `getByRole`, ARIA snapshots, axe-core scan (https://playwright.dev/docs/aria-snapshots, https://playwright.dev/docs/accessibility-testing) |
| Cookie banner, A/B variant set by cookie, local and session storage preferences | Storage state, `addCookies`, `addInitScript` |
| Service worker with an offline cache on one page | Service-worker handling in routing (https://playwright.dev/docs/service-workers) |
| Console errors, a failed request and a CSP violation on a "broken" page | `page.on('console')`, `pageerror`, `requestfailed`, trace viewer |
| Admin "audit log" that records every API call in the workspace | UI/API hybrid: act in UI, assert through API, and the reverse |
| A "buggy build" switch (`?build=buggy`) with 10–15 planted defects | Capstone: students' suite must catch them; AI-agent and triage lectures (https://playwright.dev/docs/test-agents) |

### 7.3 Non-functional rules for the app

- No external network calls at runtime (fonts, CDNs, analytics), so it works offline and in locked-down company laptops.
- One port, one process, no native modules if possible; Windows, macOS and Linux tested in CI.
- Pinned dependencies and a tagged release per course version, so lecture N always matches tag N.
- Semantic versioning for the API; the OpenAPI document is generated from the route definitions, not hand-written.
- MIT licence; no third-party brand names or logos.
- A nightly CI job runs the reference suite against `@playwright/test@latest` and `@next` to catch breakage before students do.

---

## 8. Suggested use of external targets by lecture

| Lecture area | Target | Why |
|---|---|---|
| First test, codegen, trace viewer | demo.playwright.dev/todomvc | Zero setup; matches the official docs |
| First network mock | demo.playwright.dev/api-mocking | Matches https://playwright.dev/docs/mock |
| Everything from locators to the framework build | Own app | Controlled, isolated |
| "Sites you do not own": cookie banners, odd widgets, flaky pages | the-internet (local Docker; hosted as a bonus) | Apache-2.0, very wide widget list, maintained |
| Real production API with a personal token; UI/API hybrid on a real product | GitHub REST API | Per-student isolation by design; used by the Playwright docs |
| Optional homework | Juice Shop via Docker, RealWorld demo API | Extra practice; clearly marked as optional and third-party |

Rules for third-party targets in a paid course:
- Never make a graded exercise depend on one.
- Link to them; do not re-host or copy their content.
- State in the lecture that the site may change, and keep a local alternative.

---

## 9. Items not verified today

- Cloudflare's Developer Platform service-specific terms (whether free-plan commercial use carries any condition). The pricing and limits pages show no restriction; the terms page fetched was only an index.
- Whether static asset requests on Workers count against the 100,000 requests/day limit.
- Workers Paid price ($5/month from prior knowledge).
- RealWorld hosted demo: reset schedule, rate limits, terms. The isolation sentence is from the README only and was not tested (testing needs account creation).
- Contact List App: per-user isolation was not tested today; the "database will be purged as needed" notice was read on the home page.
- Ads, captchas and overlays on automationexercise.com, demoqa.com, practice.expandtesting.com, demoblaze.com: not inspected in a browser today.
- OrangeHRM demo credentials and API suitability; Parabank Swagger; ServeRest run command and licence; gorest reset behaviour; DummyJSON write persistence; Vikunja API details; Juice Shop "data resets on restart".
- Stars and dates for hosted-only sites without a repo cannot be given.
- `pushed_at` dates are used for a few repos where the default-branch commit date was not fetched (marked "pushed"); they can reflect bot branches.
- Build-time estimate (1–2 weeks) and the request counts in 5.1 are estimates, not measurements.

---

## 10. Sources

Repos (GitHub API and READMEs, 2026-12-10):
- https://github.com/cypress-io/cypress-realworld-app
- https://github.com/realworld-apps/realworld (redirect target of gothinkster/realworld), https://docs.realworld.show/introduction/, https://docs.realworld.show/specifications/backend/introduction/
- https://github.com/saucelabs/sample-app-web
- https://github.com/juice-shop/juice-shop
- https://github.com/testsmith-io/practice-software-testing (LICENSE and README)
- https://github.com/mwinteringham/restful-booker, https://github.com/mwinteringham/restful-booker-platform, https://restful-booker.herokuapp.com/
- https://github.com/saucelabs/the-internet
- https://github.com/Inflectra/ui-test-automation-playground
- https://github.com/parasoft/parabank
- https://github.com/orangehrm/orangehrm, https://github.com/opencart/opencart, https://github.com/nopSolutions/nopCommerce
- https://github.com/medusajs/medusa, https://github.com/saleor/saleor, https://github.com/vendurehq/vendure, https://github.com/spree/spree
- https://github.com/kanboard/kanboard, https://github.com/wekan/wekan, https://github.com/plankanban/planka, https://github.com/go-vikunja/vikunja, https://github.com/mattermost-community/focalboard
- https://github.com/tastejs/todomvc, https://github.com/microsoft/playwright (examples folder), https://github.com/microsoft/playwright-examples (archived)
- https://github.com/Ovi/DummyJSON, https://dummyjson.com/docs, https://github.com/typicode/jsonplaceholder, https://github.com/swagger-api/swagger-petstore, https://reqres.in/
- https://github.com/ServeRest/ServeRest, https://github.com/bondar-artem/pw-practice-app, https://github.com/BMayhew/awesome-sites-to-test-on
- https://github.com/takeyaqa/hotel-example-site, https://github.com/jecfish/coffee-cart, https://github.com/abhivaikar/PlayPI, https://github.com/grafana/quickpizza
- https://thinking-tester-contact-list.herokuapp.com/, https://practice.expandtesting.com/

Playwright docs:
- https://playwright.dev/docs/api-testing, https://playwright.dev/docs/mock, https://playwright.dev/docs/auth, https://playwright.dev/docs/clock, https://playwright.dev/docs/test-webserver, https://playwright.dev/docs/api/class-websocketroute, https://playwright.dev/docs/frames, https://playwright.dev/docs/pages, https://playwright.dev/docs/dialogs, https://playwright.dev/docs/downloads, https://playwright.dev/docs/input, https://playwright.dev/docs/emulation, https://playwright.dev/docs/test-snapshots, https://playwright.dev/docs/aria-snapshots, https://playwright.dev/docs/accessibility-testing, https://playwright.dev/docs/service-workers, https://playwright.dev/docs/test-agents

Hosting:
- https://developers.cloudflare.com/workers/platform/limits/, https://developers.cloudflare.com/durable-objects/platform/pricing/, https://developers.cloudflare.com/d1/platform/pricing/
- https://vercel.com/docs/plans/hobby, https://vercel.com/docs/limits/fair-use-guidelines, https://vercel.com/legal/terms
- https://docs.fly.io/about/pricing, https://render.com/docs/free, https://docs.railway.com/reference/pricing/plans
- https://supabase.com/pricing, https://neon.com/pricing, https://turso.tech/pricing, https://deno.com/deploy/pricing
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits, https://docs.github.com/en/billing/concepts/product-billing/github-codespaces, https://docs.github.com/en/billing/concepts/product-billing/github-actions
