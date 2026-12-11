## Part 8: CI/CD at scale

### Section 36: GitHub Actions from zero  (9 lectures, about 52 min)
The learner goes from "tests run on my laptop" to a workflow that starts Orderly, runs the suite on every pull request and keeps the report and traces. By the end they can read every line of the official workflow and explain each choice in it.

#### 36.1 What CI is and what a runner is
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain what continuous integration does for a test suite and what a runner is.
- **Why:** A test that only runs on one laptop protects one person. CI runs the same suite on a clean machine for every change, so "it works for me" stops being an argument.
- **Real example:** A change to the Orderly order form is pushed. A fresh `ubuntu-latest` runner checks out the code, installs, starts Orderly and runs the tests with no leftovers from anyone's laptop.
- **Analogy:** A runner is a rented kitchen that is cleaned out after every meal: you bring the recipe and the ingredients each time.
- **Demo:** none
- **Interview questions:** 1) What problem does CI solve that running tests locally does not? 2) What is a runner, and what is on it when a job starts? 3) Why does a clean machine find bugs your laptop hides?
- **Sketchboard:** 1) A laptop with a green tick next to a clean rented kitchen with a red cross, same recipe card in both. 2) Arrow chain: push, runner starts, install, start app, run tests, report, runner thrown away.
- **3D scene (Three.js):** A code push lights a beacon, a fresh machine labelled "runner" rises from the ground, runs the tests and sinks away, leaving a result flag behind.
- **Docs:** https://playwright.dev/docs/ci-intro · https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- **Real on screen:** https://docs.github.com/en/actions/reference/runners/github-hosted-runners at the standard runner table, https://playwright.dev/docs/ci-intro at its opening, and the course repo's real GitHub Actions run page for .github/workflows/ci.yml with the fresh ubuntu-latest set-up log expanded.
- **Story beat:** Orderly's big sale weekend is coming, and tests that run on one laptop cannot guard every pull request.

#### 36.2 Workflow anatomy: the official workflow line by line
- **Type:** demo · **Length:** 6 min
- **Goal:** Read and write the workflow that `npm init playwright` generates: triggers, one job, its steps.
- **Why:** Most people copy a workflow and never read it. We start from the official file because every line has a reason, and copied files from old tutorials carry old action versions and old advice.
- **Real example:** `.github/workflows/playwright.yml` in the Orderly repo: `push` and `pull_request` on `main`, `runs-on: ubuntu-latest`, checkout, `setup-node` with `lts/*`, `npm ci`, `npx playwright install --with-deps`, `npx playwright test`, upload `playwright-report`.
- **Analogy:** A workflow is a checklist taped to the kitchen door: when to cook, in which kitchen, and the steps in order.
- **Demo:** Browser: the Actions tab showing the run and each step's log · IDE: the workflow file narrated top to bottom · Run: a push that turns the run green.
- **Interview questions:** 1) What are a trigger, a job and a step? 2) Why `npm ci` and not `npm install` in CI? 3) What does `--with-deps` add to `npx playwright install`?
- **Sketchboard:** 1) Three nested boxes labeled "when", "job", "steps". 2) A checklist on a door with six ticked lines.
- **3D scene (Three.js):** A workflow drawn as a track of stations labelled "get the code", "install", "browsers", "test" and "upload", with a cart rolling through each station in turn.
- **Docs:** https://playwright.dev/docs/ci-intro · https://playwright.dev/docs/ci
- **VERIFY:** The docs samples use `actions/checkout@v6`, `actions/setup-node@v6`, `actions/upload-artifact@v5`; the research file found newer majors released (checkout v7, setup-node v7, upload-artifact v7). Decide which to pin and run it once. Node must be 22, 24 or 26.
- **Real on screen:** https://playwright.dev/docs/ci-intro at the generated workflow, the workflow file in the IDE narrated top to bottom, and the real Actions tab with each step's log expanded on a green run after a push.
- **Story beat:** Before the sale weekend, every pull request must run the suite on a clean machine, starting from the official file.

#### 36.3 Starting Orderly in CI with `webServer`
- **Type:** demo · **Length:** 6 min
- **Goal:** Let Playwright start the app before the tests and wait until it is ready.
- **Why:** The tempting way is a background step plus a sleep. `webServer` waits for a real readiness signal and stops the server afterwards, so the run is not a guess.
- **Real example:** `webServer` with `command: 'npm start'`, `url` pointing at Orderly's `GET /api/health`, and `reuseExistingServer: !process.env.CI`. We also show why `port` is deprecated in favour of `url`.
- **Analogy:** The waiter does not take orders until the kitchen light is on.
- **Demo:** Browser: Orderly's health endpoint answering · IDE: the `webServer` block and `baseURL` in the config · Run: the CI log showing the server start, then the tests; then a run with a wrong `url` that fails after the `timeout`.
- **Interview questions:** 1) How does Playwright decide the server is ready? 2) Why is `reuseExistingServer` true locally and false in CI? 3) What does `wait` add on top of `url`?
- **Sketchboard:** 1) A kitchen with a light bulb; a waiter waiting at the door until it glows. 2) Timeline: start app, ask "ready?", ready, tests, stop app.
- **3D scene (Three.js):** On a runner machine an app block labelled "Orderly" starts and its light turns green. Only then does the test block begin sending packets to it.
- **Docs:** https://playwright.dev/docs/test-webserver
- **Real on screen:** https://playwright.dev/docs/test-webserver at the configuration part, Orderly's /api/health answering in Chrome, the webServer block in playwright.config.ts, and the real CI log showing the server start then the tests, followed by the red run with a wrong url timing out.
- **Story beat:** The sale-weekend pipeline must start Orderly itself and wait for it, not hope a sleep was long enough.

#### 36.4 Artifacts: getting the report and traces out of the runner
- **Type:** demo · **Length:** 6 min
- **Goal:** Upload the HTML report from CI, download it and open a trace from it.
- **Why:** The runner is deleted when the job ends. Without an upload step a red build leaves only log lines. The step uses `if: ${{ !cancelled() }}` because a plain step is skipped exactly when tests fail.
- **Real example:** An Orderly customers-table test fails in CI. We download the `playwright-report` artifact and open it with `npx playwright show-report`, then click the trace icon. The config uses `trace: 'on-first-retry'` with `retries` set on CI.
- **Analogy:** The flight recorder has to leave the plane before the plane is scrapped.
- **Demo:** Browser: the run page, the artifact download, then the served report and trace · IDE: the upload step and the `trace` and `retries` lines · Run: `show-report` on the downloaded zip.
- **Interview questions:** 1) Why does the upload step need a condition? 2) Why can you not just double-click the downloaded report's file to see traces? 3) With `on-first-retry`, which attempt has a trace?
- **Sketchboard:** 1) A box labeled "report" being carried out of a building that is about to be demolished. 2) Three attempts in a row, a camera only over the second.
- **3D scene (Three.js):** A runner machine finishes and starts to vanish, but a crane first lifts out boxes labelled "report" and "traces" onto a shelf labelled "artifacts".
- **Docs:** https://playwright.dev/docs/ci-intro · https://playwright.dev/docs/trace-viewer-intro · https://playwright.dev/docs/test-cli
- **Real on screen:** The real Actions run page with the playwright-report artifact, the downloaded zip served with `npx playwright show-report`, the trace opened from its trace icon, and https://playwright.dev/docs/ci-intro at the viewing the HTML report part.
- **Story beat:** A customers-table test fails on CI before the sale, and the evidence must leave the runner before it is deleted.

#### 36.5 The `github` reporter and its matrix caveat
- **Type:** demo · **Length:** 5 min
- **Goal:** Show failures as annotations on the pull request, and know when not to.
- **Why:** Reviewers look at the pull request, not at logs. The `github` reporter puts the failure next to the code. The docs say it is not recommended with a matrix strategy, because the same failure is annotated once per job.
- **Real example:** A failing Orderly login test shows up as an annotation on the changed file. Then the same suite in a two-job matrix shows the duplicate annotations, and we remove the reporter from the matrix jobs.
- **Analogy:** One sticky note on the right page helps; the same note on every page hides the page.
- **Demo:** Browser: the pull request's file view with the annotation · IDE: `reporter: process.env.CI ? 'github' : 'list'` · Run: a single-job run, then a matrix run with doubled annotations.
- **Interview questions:** 1) What does the `github` reporter add to a pull request? 2) Why is it a problem with a matrix? 3) What is the default reporter on CI when you set none?
- **Sketchboard:** 1) A document with one sticky note. 2) The same document buried under identical sticky notes.
- **Docs:** https://playwright.dev/docs/test-reporters
- **Real on screen:** https://playwright.dev/docs/test-reporters at the github reporter part with its matrix warning, the real pull request file view with one annotation on the Orderly login test, and the matrix run with the doubled annotations.
- **Story beat:** Reviewers racing toward the sale read pull requests, not logs, so failures should sit beside the changed code.

#### 36.6 Container jobs: the pinned Playwright image, and why not to cache browsers
- **Type:** demo · **Length:** 6 min
- **Goal:** Run the job inside the official Playwright image with a tag that matches the installed package.
- **Why:** The image already has browsers and system libraries, so there is no install step. The tag must match `@playwright/test`, or Playwright cannot find its browser executables. The docs also say caching browser binaries is not recommended: restoring takes about as long as downloading.
- **Real example:** The Orderly job gets `container` with `mcr.microsoft.com/playwright:v1.66.0-noble` and `options: --user 1001`. Then we bump the package without the tag and watch it fail.
- **Analogy:** A rented kitchen that comes with the oven installed, but only your pans from the same set fit it.
- **Demo:** Browser: the run log with no browser download · IDE: the `container` block next to the version in `package.json` · Run: a green run, then the mismatch failure.
- **Interview questions:** 1) What is in the Playwright image and what is not? 2) What happens when image tag and package version differ? 3) Why do the docs advise against caching browsers?
- **Sketchboard:** 1) Two puzzle pieces labeled "image" and "package" that only fit with the same number. 2) Two equal-length bars: "download" and "restore from cache".
- **3D scene (Three.js):** A sealed container block with a version badge slides onto a runner already holding its browsers, beside a second runner that must fetch each browser one by one.
- **Docs:** https://playwright.dev/docs/ci · https://playwright.dev/docs/docker
- **VERIFY:** The docs page still printed `v1.64.1-noble`; the research file saw `v1.66.0-noble` on MCR. Pull that tag and run once. Re-read docs for 1.66.
- **Real on screen:** https://playwright.dev/docs/docker at the image tags part, the container block beside package.json in the IDE, a real Actions log with no browser download, then the red run after bumping the package without the tag. The tag shown is the one pulled and logged.
- **Story beat:** Install minutes add up across the sale-weekend runs, so the job moves into the pinned Playwright image.

#### 36.7 Secrets and environments
- **Type:** demo · **Length:** 6 min
- **Goal:** Pass credentials to a job without putting them in the repo, and know where they can leak.
- **Why:** Typing a password into the workflow is the tempting way and it is permanent in git history. The docs also warn that traces, HTML reports and console logs can contain credentials, so the artifact store has to be trusted.
- **Real example:** The Orderly admin password for the hosted copy is stored as a repository secret and read as an environment variable in the test step. A pull request from a fork gets no secrets, so that job skips itself.
- **Analogy:** A key kept in the building's safe and handed to the cook for one shift, not taped under the doormat.
- **Demo:** Browser: Settings, Secrets and variables, Actions; a masked value in the log · IDE: the workflow step reading the secret and the test reading the variable · Run: a run with the secret, and a fork run that skips.
- **Interview questions:** 1) Where can a secret leak even when the log masks it? 2) Why do fork pull requests not get secrets? 3) How should a job behave when its secret is missing?
- **Sketchboard:** 1) A safe handing a key to a cook, and a doormat with a crossed-out key. 2) A report folder with a small key visible inside it and a warning triangle.
- **Docs:** https://playwright.dev/docs/ci-intro (Properly handling Secrets)
- **VERIFY:** GitHub "environments" (per-environment secrets, approval rules) are not described in the research files beyond the `github-pages` environment. Read GitHub's docs before scripting that half.
- **Real on screen:** https://playwright.dev/docs/ci-intro at the properly handling secrets part, the repository's Secrets and variables settings page with values blurred, a masked value in a real run log, the workflow step in the IDE, and the fork pull request run that skips itself.
- **Story beat:** The hosted Orderly admin password must reach the sale-weekend tests without ever entering git history.

#### 36.8 Time limits and schedules: `globalTimeout`, PR smoke, nightly regression
- **Type:** demo · **Length:** 6 min
- **Goal:** Cap a run the right way and split the suite into a fast pull-request check and a full nightly run.
- **Why:** A job-level `timeout-minutes` kills the runner and you lose the report. `globalTimeout` lets Playwright stop itself so the reporters still write. Running everything on every pull request is slow; a tagged smoke set keeps feedback fast.
- **Real example:** Orderly config sets `globalTimeout: 60 * 60 * 1000`. The pull-request workflow runs `--grep @smoke`; a second workflow runs the whole suite at night.
- **Analogy:** A referee who ends the match and still writes the score sheet, instead of someone cutting the stadium's power.
- **Demo:** Browser: two workflows in the Actions tab · IDE: `globalTimeout` in the config, tags on tests, the two workflow files · Run: a run stopped by a tiny `globalTimeout` that still uploads a report.
- **Interview questions:** 1) Why `globalTimeout` instead of `timeout-minutes`? 2) If you keep `timeout-minutes`, how should it relate to `globalTimeout`? 3) What belongs in a smoke set?
- **Sketchboard:** 1) A referee with a whistle and a score sheet next to a hand on a power switch. 2) A small fast lane labeled "every pull request" and a wide lane labeled "every night".
- **Docs:** https://playwright.dev/docs/ci · https://playwright.dev/docs/test-annotations
- **VERIFY:** The scheduled trigger syntax for the nightly workflow is not in the research files; take it from GitHub's docs and run it once.
- **Real on screen:** https://playwright.dev/docs/ci at the part on globalTimeout, the two workflows in the real Actions tab, the tags and config in the IDE, and a real run stopped by a tiny globalTimeout that still uploads its report.
- **Story beat:** During the sale every pull request needs a fast answer, while the full regression can run overnight.

#### 36.9 Interview corner: GitHub Actions for Playwright
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer the common CI questions out loud, in order, from one mental picture.
- **Why:** Interviewers ask about CI to see if you have run a suite for a team, not just written tests. Saying the reasons aloud is what makes them stick.
- **Real example:** Each answer points back at the Orderly workflow built in this section.
- **Analogy:** A pilot repeating the pre-flight checklist until it needs no paper.
- **Demo:** none
- **Interview questions:** 1) Walk me through your Playwright workflow file. 2) How does the app under test start in CI? 3) How do you look at a failure that happened on a runner? 4) Why pin the Docker image tag? 5) How do you stop a hung run and keep the report? 6) What runs on a pull request and what runs nightly?
- **Sketchboard:** 1) The section's arrow chain again with one question mark over each link. 2) A checklist card with six lines.
- **Docs:** https://playwright.dev/docs/ci-intro · https://playwright.dev/docs/ci
- **Real on screen:** Five to ten second clips from this section, one per card: the workflow file, the server start in the CI log, the downloaded report and trace, the image tag beside package.json, the globalTimeout run and the two workflows in the Actions tab.
- **Story beat:** After the sale weekend, the engineer explains Orderly's pipeline to an interviewer from memory.

### Section 37: Sharding and parallel runs at scale  (8 lectures, about 48 min)
The learner splits the Orderly suite across machines, merges the results into one report and can say what the split costs. By the end they can choose workers and shards from measurements, not from habit.

#### 37.1 Workers versus shards
- **Type:** concept · **Length:** 5 min
- **Goal:** Tell apart parallelism inside one machine (workers) and across machines (shards).
- **Why:** People raise `workers` on a small runner and get timeouts. Workers share one machine's CPU; shards add machines. The docs recommend `workers: 1` on CI for stability and sharding for wider parallelism.
- **Real example:** The Orderly suite on one runner with several workers, then the same suite cut into four shards on four runners.
- **Analogy:** Workers are more cooks in one kitchen; shards are more kitchens.
- **Demo:** none
- **Interview questions:** 1) What is a worker in Playwright? 2) What is a shard? 3) When does adding workers make a run slower or flakier?
- **Sketchboard:** 1) One kitchen crowded with cooks bumping elbows. 2) Four kitchens side by side with one cook each, the order tickets split between them.
- **3D scene (Three.js):** One machine with four worker lanes, then a row of four machines each with its own lanes. Labels "workers inside one machine" and "shards across machines".
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-sharding · https://playwright.dev/docs/ci
- **Real on screen:** https://playwright.dev/docs/test-sharding at its opening, https://playwright.dev/docs/ci at the workers advice, then a real Actions run of the Orderly suite on one runner beside the four-shard run. A UML deployment diagram of runners, workers and shards, drawn from the workflow file.
- **Story beat:** The sale-weekend suite takes too long on one runner, and the choice is more cooks or more kitchens.

#### 37.2 `--shard` and how balancing works
- **Type:** demo · **Length:** 6 min
- **Goal:** Run one shard of a suite and predict which tests land in it, with and without `fullyParallel`.
- **Why:** Without `fullyParallel`, Playwright shards whole files, so one huge file makes one slow shard. With `fullyParallel: true` it balances single tests. Knowing this explains uneven shard times.
- **Real example:** Orderly has a long customers-table spec and many small specs. We run `--shard=1/4` to `--shard=4/4` with `--list` in both modes and compare the split. Statically skipped tests are not counted.
- **Analogy:** Dealing cards one by one gives even hands; dealing whole sealed packs does not.
- **Demo:** Browser: the customers table the big spec covers · IDE: `fullyParallel` in the config · Run: `--shard` with `--list` four times, before and after.
- **Interview questions:** 1) What does `--shard=2/4` mean? 2) How does `fullyParallel` change shard balance? 3) Why keep spec files small and even when not fully parallel?
- **Sketchboard:** 1) A dealer handing single cards to four players. 2) The same dealer handing sealed packs of different sizes.
- **3D scene (Three.js):** A long stack of test cards is cut into four piles labelled "shard 1 of 4" to "shard 4 of 4", and the piles shift cards to even out their heights.
- **Docs:** https://playwright.dev/docs/test-sharding · https://playwright.dev/docs/test-parallel
- **Real on screen:** https://playwright.dev/docs/test-sharding at the balancing shards part, fullyParallel in playwright.config.ts, and the real terminal running `--shard` with `--list` four times before and after, the long customers-table spec landing in one shard.
- **Story beat:** One sale-weekend shard runs far longer than the others, and the way the cards are dealt explains it.

#### 37.3 Matrix sharding in GitHub Actions, and `--pass-with-no-tests`
- **Type:** demo · **Length:** 7 min
- **Goal:** Run four shards as four parallel jobs from one workflow.
- **Why:** Writing four copies of a job is the tempting way. A matrix writes it once. `fail-fast: false` keeps the other shards running when one fails, so you see every failure in one go.
- **Real example:** The Orderly nightly workflow gets a matrix with `shardIndex` and `shardTotal` and runs `--shard` from those values. Then a filter that matches nothing shows the 1.65 change: the sharded run fails with "No tests found" unless `--pass-with-no-tests` is given.
- **Analogy:** One order form with a "copies: 4" box instead of four hand-written forms.
- **Demo:** Browser: four jobs running side by side in the Actions tab · IDE: the `strategy` block and the test step · Run: the green matrix, then the "No tests found" run and its fix.
- **Interview questions:** 1) Why set `fail-fast: false` for shards? 2) What changed for sharded runs with zero matching tests? 3) Why must each matrix job's artifact name be unique?
- **Sketchboard:** 1) One form going into a copier, four identical jobs coming out with numbers 1 to 4. 2) Four lanes, one red, the other three still running.
- **3D scene (Three.js):** One workflow beacon fans out into a grid of runner machines, each labelled with its shard number, all running at once and sending back a result flag.
- **Docs:** https://playwright.dev/docs/test-sharding · https://playwright.dev/docs/release-notes (1.65)
- **Real on screen:** https://playwright.dev/docs/release-notes at the 1.65 note on sharded runs, the real Actions tab with four shard jobs side by side, the strategy block in the IDE, then the red No tests found run and its fix. A UML deployment diagram of the matrix, drawn from the workflow file.
- **Story beat:** The sale-weekend workflow fans out to four machines from one job definition.

#### 37.4 The `blob` reporter and `merge-reports`
- **Type:** demo · **Length:** 6 min
- **Goal:** Turn four shard results into one HTML report.
- **Why:** Four separate reports mean four downloads and no overall picture. Each shard writes a `blob` report; a final job downloads them and runs `merge-reports`. The `github` reporter can be added here, once, instead of in every shard.
- **Real example:** Orderly config uses `blob` on CI and `html` locally. Shards upload `blob-report-<index>`; the merge job collects them with `merge-multiple` and produces one `playwright-report`.
- **Analogy:** Four note-takers at four tables, one editor who binds the notes into a single book.
- **Demo:** Browser: the merged report with tests from all shards · IDE: the reporter line and the merge job · Run: the merge job log, then `show-report` on the result.
- **Interview questions:** 1) Why not use the `html` reporter in each shard? 2) What does the merge job need from the shard jobs? 3) What happens to old files in the blob output folder?
- **Sketchboard:** 1) Four people handing notebooks to an editor who holds one bound book. 2) Arrows from four boxes into one box labeled "one report".
- **3D scene (Three.js):** Small result packets labelled "blob" fly in from each shard machine and merge into one large block labelled "merged report".
- **Docs:** https://playwright.dev/docs/test-sharding · https://playwright.dev/docs/test-reporters
- **Real on screen:** https://playwright.dev/docs/test-sharding at the merging reports part, the real merge job log on the Actions run page, and the downloaded merged report opened with `show-report` showing tests from every shard. A UML deployment diagram of shards, blob artifacts and the merged report, drawn from the workflow.
- **Story beat:** Managers want one sale-weekend report, not four zips, so the shards are bound into one book.

#### 37.5 Workers, runner size and cost
- **Type:** demo · **Length:** 6 min
- **Goal:** Choose a `workers` value for a given runner and estimate what a sharded run costs.
- **Why:** Sharding cuts waiting time but not machine time: four shards bill four runners, each paying the setup again. The docs advise `workers: 1` on CI and more only on powerful runners. Standard `ubuntu-latest` has 4 CPUs on public repos and 2 on private ones.
- **Real example:** The Orderly suite on one runner at 1, 2 and 4 workers, then as 4 shards. We write down wall time and total billed minutes for each.
- **Analogy:** Four taxis get the group there sooner, and you pay four fares.
- **Demo:** Browser: run durations in the Actions tab · IDE: `workers: process.env.CI ? 1 : undefined` and its variants · Run: the four timed runs in a small table.
- **Interview questions:** 1) What is the difference between wall time and billed minutes? 2) Why do the docs suggest one worker on CI? 3) How would you pick workers for a 2-CPU runner?
- **Sketchboard:** 1) One bus versus four taxis with a clock and a price tag under each. 2) A dial labeled "workers" with a red zone past the number of chairs at the table.
- **3D scene (Three.js):** A dial sets machine size and worker count while one meter shows run time falling and a coin stack labelled "cost" rising, until a balanced point glows.
- **Docs:** https://playwright.dev/docs/ci · https://docs.github.com/en/actions/reference/runners/github-hosted-runners · https://docs.github.com/en/billing/concepts/product-billing/github-actions
- **VERIFY:** Timings come from real runs logged for the course; say them only after measuring. Re-check GitHub's per-minute rates on recording day.
- **Real on screen:** https://docs.github.com/en/billing/concepts/product-billing/github-actions at the per-minute rates, https://docs.github.com/en/actions/reference/runners/github-hosted-runners at the runner sizes, the run durations in the real Actions tab, and the table of measured timings kept in the repo.
- **Story beat:** The sale weekend has a CI budget, so the team measures what faster runs really cost.

#### 37.6 Measuring: the Speedboard and the `perfetto` reporter
- **Type:** demo · **Length:** 6 min
- **Goal:** Find the slowest tests and see how busy each worker was.
- **Why:** People guess where time goes and tune the wrong thing. The HTML report's Speedboard sorts tests by slowness and shows a Timeline for merged reports. The `perfetto` reporter draws one lane per worker with hooks, fixtures and steps nested.
- **Real example:** On the merged Orderly report the slow dashboard test tops the Speedboard. The Perfetto timeline shows a long fixture setup repeated in every worker.
- **Analogy:** A race replay with a lap timer per runner, instead of arguing about who was slow.
- **Demo:** Browser: the Speedboard tab and the Perfetto UI · IDE: adding `perfetto` with `--add-reporter` · Run: a run that writes `test-results/perfetto.json`.
- **Interview questions:** 1) How do you find the slowest tests in a suite? 2) What does a lane-per-worker timeline show that a list does not? 3) What is the difference between `--add-reporter` and `--reporter`?
- **Sketchboard:** 1) Runners on a track, each with a stopwatch above. 2) Horizontal lanes with blocks of different lengths and one long block circled.
- **3D scene (Three.js):** A wide timeline with one lane per worker, each filled with bars for tests. Idle gaps glow amber and the longest bar is highlighted as "slowest".
- **Docs:** https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/release-notes (1.57, 1.58, 1.63)
- **Real on screen:** The Speedboard tab of the merged Orderly HTML report, the real perfetto.json opened in the Perfetto UI with one lane per worker, the terminal adding the reporter with `--add-reporter`, and https://playwright.dev/docs/test-reporters at the perfetto reporter part.
- **Story beat:** The sale-weekend run is still slow somewhere, and a replay with lap times shows where.

#### 37.7 Publishing the merged report to GitHub Pages
- **Type:** demo · **Length:** 6 min
- **Goal:** Give the team a link to the latest report instead of a zip.
- **Why:** A zip download is fine for one engineer and too much friction for a manager. The Playwright docs show Azure Storage for this; we use GitHub Pages because the course already lives on GitHub. That part is GitHub's recipe, not Playwright's.
- **Real example:** After the merge job, a deploy job publishes the Orderly `playwright-report` with GitHub's Pages actions, with `pages: write` and `id-token: write` permissions and the `github-pages` environment.
- **Analogy:** Pinning the results on the notice board instead of mailing an envelope to each person.
- **Demo:** Browser: the published report URL, trace opening from it · IDE: the deploy job · Run: the workflow run ending with the Pages link.
- **Interview questions:** 1) Where would you host a test report so the team can open it? 2) What is the risk of publishing a report publicly? 3) Why does the deploy job need extra permissions?
- **Sketchboard:** 1) A notice board with one sheet pinned, people reading it. 2) An envelope with a zip icon crossed out.
- **3D scene (Three.js):** A merged report block rises from the runner and lands on a public shelf labelled "pages site", where small figures walk up and open it.
- **Docs:** https://playwright.dev/docs/ci-intro · https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- **VERIFY:** Pages action versions (docs show `configure-pages` v5, `upload-pages-artifact` v4, `deploy-pages` v4; newer majors exist). Pages on a private repo may need a paid GitHub plan: unverified. Reports can contain secrets (36.7).
- **Real on screen:** https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages, the deploy job in the IDE, the real workflow run ending with the Pages link, and the published Orderly report opening a trace in Chrome.
- **Story beat:** Managers want a link to the latest sale-weekend report, not a zip in an email.

#### 37.8 Interview corner: sharding and parallel runs
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain workers, shards, merging and cost in short spoken answers.
- **Why:** "How would you speed up a 40-minute suite?" is a standard senior question. A good answer names the trade-offs, not just the flag.
- **Real example:** Answers use the Orderly numbers measured in 37.5.
- **Analogy:** Explaining a route on a map you have already driven.
- **Demo:** none
- **Interview questions:** 1) Workers versus shards: what is the difference? 2) How does Playwright balance shards? 3) How do you get one report from many shards? 4) A shard has no tests and the build fails: why? 5) How do you decide the number of workers on CI? 6) Sharding made the run faster; did it make it cheaper?
- **Sketchboard:** 1) Kitchens-and-cooks drawing again with question marks. 2) A scale with a clock on one side and coins on the other.
- **3D scene (Three.js):** Recap: lanes, shards, merging and publishing assemble into one moving diagram, each part lighting up as its interview question is named.
- **Docs:** https://playwright.dev/docs/test-sharding · https://playwright.dev/docs/test-parallel
- **Real on screen:** Five to ten second clips from this section, one per card: the four shard jobs, the `--list` split, the merged report, the No tests found run, the measured cost table and the published Pages report.
- **Story beat:** After the sale weekend, the engineer explains how the run time was cut, using the numbers the team measured.

### Section 38: Red builds: finding and fixing failures  (9 lectures, about 59 min)
The learner gets a method for a failed CI run: sort it, read the trace, fix the cause, and keep flaky tests from hiding real bugs. By the end they have fixed several real red Orderly runs from start to finish.

#### 38.1 The triage method: app bug, test bug, flaky, environment
- **Type:** concept · **Length:** 5 min
- **Goal:** Sort any failed test into one of four buckets before touching code.
- **Why:** The tempting move is to press re-run. That hides app bugs and trains the team to ignore red. Naming the bucket first decides who acts: the developer, the test author, or whoever owns the pipeline.
- **Real example:** Four red Orderly runs: a planted defect from the buggy build, a test with a wrong assumption, a test that passes on retry, and a run where the app never started.
- **Analogy:** A nurse at the hospital door who decides which ward each patient goes to before any treatment starts.
- **Demo:** none
- **Interview questions:** 1) A test fails in CI: what do you do first? 2) How do you tell a flaky test from an app bug? 3) Why is "just re-run it" a bad habit?
- **Sketchboard:** 1) A door with four signs: "app", "test", "flaky", "environment", and a person sorting envelopes into them. 2) A re-run button with a blindfold on it.
- **3D scene (Three.js):** A red build flag drops into a sorter with four chutes labelled "app bug", "test bug", "flaky" and "environment" and slides down the right one.
- **Docs:** https://playwright.dev/docs/test-retries · https://playwright.dev/docs/best-practices
- **Real on screen:** Four real red Orderly runs on the course repo's Actions page, one per bucket, each opened at its failing line, then https://playwright.dev/docs/test-retries at the part defining passed, flaky and failed.
- **Story beat:** Mid-sale, four builds go red at once, and the team sorts them before anyone presses re-run.

#### 38.2 Downloading and reading a CI trace
- **Type:** demo · **Length:** 7 min
- **Goal:** Open the trace of a test that failed on a runner and find the failing moment.
- **Why:** Screenshots show the end; the trace shows every action with the page before and after, the network, the console and the log. The docs recommend traces over videos and screenshots for CI debugging, and against `trace: 'on'` for every test.
- **Real example:** An Orderly slow-dashboard test fails in CI. In the trace the action list, the before and after snapshots and the Network tab show the report request still pending when the assertion ran.
- **Analogy:** Watching the match replay with the commentary, not only the final score.
- **Demo:** Browser: the red run, the artifact, then the trace viewer tabs · IDE: the failing test beside the Source tab · Run: `show-report`, then `show-trace` on the zip, and trace.playwright.dev by drag and drop.
- **Interview questions:** 1) What is in a Playwright trace? 2) Which three places can you open a trace? 3) Why not record a trace for every test all the time?
- **Sketchboard:** 1) A film strip with a magnifying glass on one frame. 2) A final scoreboard next to a full replay screen with a play icon.
- **3D scene (Three.js):** A trace cassette is lifted from a remote runner machine down to a local desk, where it unrolls into a timeline with a red marker at the failing step.
- **Docs:** https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/trace-viewer-intro · https://playwright.dev/docs/best-practices
- **Real on screen:** The real red run page and its artifact, then the trace viewer on the slow-dashboard trace: action list, Before and After snapshots and the Network tab with the report request still pending, plus https://trace.playwright.dev with the zip dropped in, and https://playwright.dev/docs/best-practices at its debugging part.
- **Story beat:** The dashboard test fails only on CI during the sale, and the trace replays the moment it broke.

#### 38.3 Run less, learn sooner: `--last-failed` and `--only-changed`
- **Type:** demo · **Length:** 7 min
- **Goal:** Re-run only the failures, and run changed tests first on a pull request.
- **Why:** Re-running a whole suite to check one fix wastes minutes. `--last-failed` reads the last-run file and runs only what failed. `--only-changed` gives early feedback on a pull request, but the docs call it a heuristic that might miss tests, so the full run still follows.
- **Real example:** Three Orderly tests fail locally; after the fix, `--last-failed` runs those three. On a pull request, a first step runs `--only-changed=origin/$GITHUB_BASE_REF` with a full-history checkout, then the full suite.
- **Analogy:** Re-marking only the exam questions you got wrong, and reading the edited chapter first.
- **Demo:** Browser: the pull-request checks, fail-fast step first · IDE: the two workflow steps and the last-run file location · Run: a failing run, then `--last-failed`.
- **Interview questions:** 1) How does `--last-failed` know what failed? 2) Why can `--only-changed` not replace the full run? 3) Why does it need `fetch-depth: 0`?
- **Sketchboard:** 1) An exam sheet with three red crosses, only those being re-marked. 2) A fast small gate in front of a big gate, both must be passed.
- **Docs:** https://playwright.dev/docs/test-cli · https://playwright.dev/docs/ci
- **VERIFY:** Playwright docs have no CI recipe for `--last-failed` with "Re-run failed jobs"; persisting `.last-run.json` between attempts is a course build and must be run before scripting.
- **Real on screen:** The real terminal with a failing run and then `--last-failed`, the pull-request checks page with the changed-tests step first, the two workflow steps in the IDE, and https://playwright.dev/docs/test-cli at the last-failed and only-changed options.
- **Story beat:** Mid-sale, each fix must be proven in minutes, not after another full suite run.

#### 38.4 A flaky-test policy: `--fail-on-flaky-tests`, quarantine tags, conditional retries
- **Type:** demo · **Length:** 7 min
- **Goal:** Write down and enforce what the team does with a test that passes only on retry.
- **Why:** Retries turn a flaky test green and the flakiness is forgotten. A policy makes it visible: retries collect a trace, `--fail-on-flaky-tests` fails the main branch, and a quarantine tag takes a known-flaky test out of the gate while it is fixed.
- **Real example:** An Orderly toast test is flaky. It is tagged `@quarantine` and excluded with `--grep-invert` on pull requests, still runs nightly, and has an `issue` annotation. Conditional retry rules give extra attempts only for crash errors.
- **Analogy:** A wobbly chair gets a tag and goes to the repair corner; it is not left at the table and not thrown away.
- **Demo:** Browser: the report's "flaky" label · IDE: retries config, the tag and annotation, the workflow flags · Run: a run that passes on retry, then fails with `--fail-on-flaky-tests`.
- **Interview questions:** 1) How does Playwright define a flaky test? 2) What is your policy for flaky tests? 3) What is the risk of quarantine, and how do you limit it?
- **Sketchboard:** 1) A chair with a repair tag in a corner marked "fix by Friday". 2) Three labels: "passed", "flaky", "failed" with a spotlight on the middle one.
- **Docs:** https://playwright.dev/docs/test-retries · https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/test-cli
- **VERIFY:** Conditional retries (a list of rules in `retries`) and `retryStrategy: 'deferred'` come from the 1.66 GitHub release only: re-read docs for 1.66 and run the example.
- **Real on screen:** https://playwright.dev/docs/test-retries, the HTML report's flaky label on the Orderly toast test, the tag, annotation and retries config in the IDE, and the real run that passes on retry and then fails with `--fail-on-flaky-tests`. Conditional retry rules appear only if confirmed on 1.66.
- **Story beat:** A flaky toast test keeps turning sale-weekend builds green by luck, so the team writes a policy.

#### 38.5 Passes locally, fails in CI (1): timing, data, parallelism
- **Type:** demo · **Length:** 7 min
- **Goal:** Recognise and fix the three most common causes that come from speed and shared state.
- **Why:** "Works on my machine" is usually true and useless. A private-repo runner has 2 CPUs; the laptop has more. Slower timing, leftover data and tests sharing a record each produce a different-looking failure, and each has a proper fix that is not a sleep.
- **Real example:** Three real red Orderly runs: an assertion that raced the slow dashboard (fixed with a web-first assertion), a test that assumed seed data another test changed (fixed with `POST /api/test/reset` in a fixture), and two tests editing the same customer in parallel (fixed with unique data or a `lock`).
- **Analogy:** A dance that works alone in your room and fails on a crowded, slower floor.
- **Demo:** Browser: each failure's trace · IDE: the before and after of each test · Run: the three red runs and their green re-runs.
- **Interview questions:** 1) Name three reasons a test passes locally and fails in CI. 2) Why is a fixed wait the wrong fix for timing? 3) How do you keep parallel tests from stepping on each other's data?
- **Sketchboard:** 1) A dancer alone in a room, then the same dancer on a packed floor. 2) Two hands reaching for the same folder.
- **3D scene (Three.js):** A laptop block and a runner machine run the same test card side by side. Dials labelled "speed", "data" and "parallel lanes" read differently, and the card turns red only on the runner.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/ci
- **Real on screen:** The traces of three real red Orderly runs, the slow dashboard race, the changed seed data and two workers editing one customer, the before and after of each test in the IDE, the green reruns, and https://playwright.dev/docs/test-parallel at the avoiding shared state part.
- **Story beat:** Tests that passed on laptops fail on the sale-weekend runners, which are slower and busier.

#### 38.6 Passes locally, fails in CI (2): viewport, fonts, time zone
- **Type:** demo · **Length:** 7 min
- **Goal:** Recognise failures that come from the machine looking different, and pin those settings in config.
- **Why:** These failures look random until you know the cause. The docs warn that rendering varies by host OS, version, settings, hardware and headless mode. `timezoneId` and `locale` change the browser only; the runner process follows the `TZ` variable.
- **Real example:** Three red Orderly runs: the responsive layout shows the hamburger menu because the viewport differed, a visual gallery screenshot differs on Linux fonts, and a "due in 3 days" label is off by one because of the time zone. Fixes: an explicit `viewport`, baselines made on Linux (next lecture), `timezoneId` in `use`.
- **Analogy:** The same recipe baked in a different oven at a different altitude.
- **Demo:** Browser: local and CI screenshots side by side in the trace · IDE: the `use` block gaining `viewport`, `locale`, `timezoneId` · Run: red runs, then green.
- **Interview questions:** 1) A screenshot test passes on a Mac and fails on CI: why? 2) What does `timezoneId` change and what does it not? 3) Which settings do you pin so every machine looks the same?
- **Sketchboard:** 1) Two ovens, same cake tin, two different cakes. 2) Two clocks showing different hours over the same calendar page.
- **Docs:** https://playwright.dev/docs/emulation · https://playwright.dev/docs/test-snapshots
- **VERIFY:** The runner's default time zone and installed fonts are not in the research files; state them only from a logged run.
- **Real on screen:** Local and CI screenshots side by side in the trace for the responsive layout, the gallery and the due label, the use block in the IDE, the red runs then green, and https://playwright.dev/docs/emulation at the locale and timezone part.
- **Story beat:** On the sale weekend a due label is off by one day on CI only, because the machine looks different.

#### 38.7 Visual baselines in CI via Docker
- **Type:** demo · **Length:** 6 min
- **Goal:** Create and update screenshot baselines in the same environment CI compares them in.
- **Why:** Baselines made on a laptop never match a Linux runner, and loosening `threshold` until it passes hides real changes. Making the baselines inside the pinned Playwright image, locally and in CI, removes the difference instead.
- **Real example:** Orderly's visual gallery page. Snapshot names carry the browser and platform, so the macOS files are not even looked at on Linux. We generate Linux baselines in the container with `--update-snapshots`, commit them, and CI goes green. Then a `?bug=` switch proves it still catches a change.
- **Analogy:** Weighing on the same scale every time, instead of arguing about two scales.
- **Demo:** Browser: the gallery page and the report's image diff slider · IDE: the snapshots folder with platform-named files · Run: the suite inside Docker updating snapshots, then the CI run.
- **Interview questions:** 1) Where should visual baselines be generated, and why? 2) What does bare `-u` update? 3) Why is raising `maxDiffPixels` a risky fix?
- **Sketchboard:** 1) One scale used by two people, both reading the same number. 2) Two photos overlaid with a small highlighted difference.
- **Docs:** https://playwright.dev/docs/test-snapshots · https://playwright.dev/docs/docker · https://playwright.dev/docs/test-cli
- **Real on screen:** https://playwright.dev/docs/test-snapshots at the part on platform-named snapshot files, the snapshots folder in the IDE, the suite updating snapshots inside the Docker image in the real terminal, the CI run going green, and the report's image diff slider on the gallery with a bug switch on.
- **Story beat:** Visual tests broke every sale-weekend build because the baselines came from a Mac, so they move into the container.

#### 38.8 Lab: fix four red runs end to end
- **Type:** demo · **Length:** 7 min
- **Goal:** Take real failed runs from red to green using the method, without help.
- **Why:** Knowing each tool is not the same as using them in order under pressure. The lab repeats the loop until it is routine: bucket, trace, cause, fix, proof.
- **Real example:** A branch of the Orderly repo with four red runs: one planted defect from the buggy build (reported, not "fixed" in the test), one wrong locator, one data collision, one environment failure where `webServer` timed out. Each ends with a note saying which bucket it was and why.
- **Analogy:** A fire drill: the same steps, practised until nobody has to think.
- **Demo:** Browser: each run page, artifact and trace · IDE: each fix as a small commit · Run: `--last-failed` locally, then the green CI run.
- **Interview questions:** 1) Tell me about a failing build you fixed: what were your steps? 2) When is the right fix a bug report and not a test change? 3) How do you prove a fix worked?
- **Sketchboard:** 1) A loop of five stations: "sort", "replay", "cause", "fix", "prove". 2) Four red lights turning green one by one.
- **Docs:** https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/test-cli
- **VERIFY:** The four failing runs must exist as real runs in the course repo (run IDs logged) before scripting; no staged failures.
- **Real on screen:** Four real red runs on the course repo's Actions page with each artifact and trace, each fix as a small commit in the IDE, `--last-failed` in the terminal, and the final green CI run, with https://playwright.dev/docs/trace-viewer shown once.
- **Story beat:** The sale-weekend lab: four red runs to take to green before the doors open.

#### 38.9 Interview corner: red builds
- **Type:** interview · **Length:** 6 min
- **Goal:** Describe a debugging method for CI failures clearly and in order.
- **Why:** This is where interviews separate people who write tests from people who keep a suite alive. A method with reasons beats a list of flags.
- **Real example:** Answers reuse the four Orderly runs from the lab.
- **Analogy:** A doctor explaining a diagnosis: symptoms, tests, cause, treatment.
- **Demo:** none
- **Interview questions:** 1) What are your four failure buckets? 2) How do you read a trace from CI? 3) What is your flaky-test policy? 4) Why can a test pass locally and fail in CI? Give three causes. 5) How do you handle visual baselines across machines? 6) What do `--last-failed` and `--only-changed` do, and what are their limits?
- **Sketchboard:** 1) The four-door triage drawing with question marks. 2) A clipboard with "symptom, test, cause, treatment".
- **Docs:** https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/test-retries
- **Real on screen:** Five to ten second clips from this section, one per card: the four buckets on the run page, the CI trace, the flaky label, the time-zone screenshots, the Docker baselines and the `--last-failed` run.
- **Story beat:** After the sale, an interviewer asks the engineer how they keep a busy suite alive.

### Section 39: Docker and other CI systems  (5 lectures, about 30 min)
The learner runs the suite inside the official image on their own machine and carries the same idea to Jenkins, GitLab CI and Azure Pipelines exactly as the docs show. By the end they can also run tests against a freshly deployed preview URL.

#### 39.1 The Playwright image: what is inside, the recommended flags, a local run
- **Type:** demo · **Length:** 7 min
- **Goal:** Run the Orderly suite in the official image on your own machine with the flags the docs recommend.
- **Why:** If it runs in the image locally it runs the same in any CI that uses the image. The flags matter: `--init` avoids zombie processes, `--ipc=host` stops Chromium running out of memory. The image has browsers and system libraries but not the Playwright package, and there is no Alpine image.
- **Real example:** The Orderly repo mounted into `mcr.microsoft.com/playwright` at the pinned tag; `npm ci`, then the tests, with `webServer` starting Orderly inside the container.
- **Analogy:** A shipping container kitchen: the same inside wherever the ship docks.
- **Demo:** Browser: the HTML report produced by the container run · IDE: the run script in the repo and the tag next to `package.json` · Run: the container run in the terminal.
- **Interview questions:** 1) What do `--init` and `--ipc=host` do? 2) Is Playwright itself in the image? 3) Why is there no Alpine image?
- **Sketchboard:** 1) A shipping container with a kitchen inside, on a ship, then on a truck. 2) Two tags on the container: "tidy up" and "enough memory".
- **Docs:** https://playwright.dev/docs/docker
- **VERIFY:** Run the exact command for `v1.66.0-noble` and log it; the docs page printed `v1.64.1`. The default user is root; note what the docs say about untrusted sites.
- **Real on screen:** https://playwright.dev/docs/docker at the recommended run flags, the real terminal running the Orderly suite in the pinned image, the run script beside package.json in the IDE, and the HTML report it produced. A UML deployment diagram of container, Orderly and browsers, drawn from the run script.
- **Story beat:** A partner helping with the sale wants the suite on their machines, and the container runs it the same everywhere.

#### 39.2 Jenkins and GitLab CI, as the docs show them
- **Type:** demo · **Length:** 6 min
- **Goal:** Read the documented Jenkins and GitLab CI setups and map each line to what you know from GitHub Actions.
- **Why:** Many teams are not on GitHub Actions. The idea does not change: use the pinned image, `npm ci`, run the tests. We show only what the Playwright docs show, so nothing here is guessed.
- **Real example:** A Jenkins pipeline with a `docker` agent on the Playwright image running the Orderly suite, and a GitLab job with the same `image`, using `parallel` and `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`.
- **Analogy:** Different car brands, same pedals: learn where each one put the handbrake.
- **Demo:** Browser: the pipeline view in each tool · IDE: the two pipeline files side by side with the GitHub workflow · Run: one real pipeline run per tool.
- **Interview questions:** 1) How would you move a Playwright workflow from GitHub Actions to Jenkins? 2) How does GitLab pass shard numbers? 3) What stays the same on every CI system?
- **Sketchboard:** 1) Three dashboards of different cars with the same three pedals highlighted. 2) One container being lifted onto three different trucks.
- **Docs:** https://playwright.dev/docs/ci (Jenkins, GitLab CI)
- **VERIFY:** A real Jenkins and a real GitLab run are needed for the "Run" part. How Jenkins triggers on a commit is not in the research files (a competitor review asked for it): read Jenkins docs or leave it out.
- **Real on screen:** https://playwright.dev/docs/ci at the Jenkins and GitLab CI parts, the two pipeline files beside the GitHub workflow in the IDE, and one real pipeline run per tool on its own pipeline page, accounts blurred.
- **Story beat:** The sale partner runs Jenkins and GitLab, so the suite has to move without changing its pedals.

#### 39.3 Azure Pipelines, as the docs show it
- **Type:** demo · **Length:** 6 min
- **Goal:** Run the suite in Azure Pipelines and publish results in its test tab.
- **Why:** Azure Pipelines does not read the HTML report. It reads JUnit, so the docs add the `junit` reporter and publish that file, with the HTML report as a pipeline artifact. Skipping JUnit is the common mistake.
- **Real example:** The Orderly pipeline: Node task, `npm ci`, `npx playwright install --with-deps`, the tests with `CI` set, then `PublishTestResults@2` for the JUnit file and `PublishPipelineArtifact@1` for `playwright-report`, both with `condition: succeededOrFailed()`.
- **Analogy:** The office only accepts forms in its own format, so you fill in that form as well.
- **Demo:** Browser: the Tests tab and the artifact in Azure DevOps · IDE: the pipeline file and the `junit` reporter line · Run: one real pipeline run.
- **Interview questions:** 1) Why does Azure Pipelines need the JUnit reporter? 2) What does `succeededOrFailed()` do here? 3) How do you shard in Azure Pipelines?
- **Sketchboard:** 1) A counter clerk accepting one specific form and pushing back another. 2) Two outputs from one run: a form for the office, a book for the team.
- **Docs:** https://playwright.dev/docs/ci (Azure Pipelines)
- **VERIFY:** The docs sample uses Node `'22'` in `UseNode@1`; confirm the task and a supported Node version in a real run. Needs an Azure DevOps organisation.
- **Real on screen:** https://playwright.dev/docs/ci at the Azure Pipelines part, the pipeline file and the junit reporter line in the IDE, then a real Azure DevOps run with its Tests tab and the playwright-report artifact, organisation name blurred.
- **Story beat:** The partner's office uses Azure Pipelines, which reads only JUnit, so the sale-weekend run fills in its form too.

#### 39.4 Deployment-triggered runs against a preview URL
- **Type:** demo · **Length:** 6 min
- **Goal:** Run the suite against a deployed copy of the app when a deployment succeeds.
- **Why:** `webServer` tests the code on the runner. A preview deployment tests what was really deployed, with real hosting in the way. The docs trigger on `deployment_status` and pass the target URL in as the base URL.
- **Real example:** The hosted Orderly copy is deployed for a pull request. A workflow fires on a successful deployment and runs the smoke set with the base URL taken from `github.event.deployment_status.target_url`. Config skips `webServer` when that variable is set.
- **Analogy:** Tasting the dish at the table it was served on, not only in the kitchen.
- **Demo:** Browser: the preview URL and the deployment event in the pull request · IDE: the workflow trigger, the condition and the config's base URL · Run: the triggered run.
- **Interview questions:** 1) What is the difference between testing a local server and a preview deployment? 2) How does the test learn the preview URL? 3) Which tests would you run against a preview, and why not all?
- **Sketchboard:** 1) A dish in the kitchen and the same dish on a customer's table, a taster at each. 2) A chain: "deployed", "signal", "tests", "result on the pull request".
- **Docs:** https://playwright.dev/docs/ci (On deployment)
- **VERIFY:** The docs example is Vercel-style; confirm that the hosted Orderly platform emits `deployment_status` with a `target_url`, or use a GitHub deployment created by the deploy job.
- **Real on screen:** https://playwright.dev/docs/ci at the on deployment part, the hosted Orderly preview URL and the deployment event on the pull request, the trigger and config in the IDE, and the real triggered run on the Actions page.
- **Story beat:** Before the sale opens, the team tests the deployed preview itself, not only the code on the runner.

#### 39.5 Interview corner: Docker and other CI systems
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain how the same suite runs in Docker and in any CI system.
- **Why:** "We use Jenkins, can you set this up?" should get a calm yes with reasons, not a list of GitHub-only steps.
- **Real example:** Answers refer to the Orderly container run and the three pipelines.
- **Analogy:** Describing the pedals, not the car brand.
- **Demo:** none
- **Interview questions:** 1) Why run Playwright in Docker? 2) Which Docker flags do the docs recommend and why? 3) What three steps does every CI need? 4) How do test results reach Azure Pipelines or Jenkins? 5) How would you test a preview deployment?
- **Sketchboard:** 1) One container, four trucks with different logos drawn as plain shapes. 2) Three stepping stones: "browsers ready", "install", "run".
- **Docs:** https://playwright.dev/docs/ci · https://playwright.dev/docs/docker
- **Real on screen:** Five to ten second clips, one per card: the container run in the terminal, https://playwright.dev/docs/docker at the flags, the Jenkins, GitLab and Azure pipeline pages, and the deployment-triggered run.
- **Story beat:** After the sale, an interviewer asks whether the engineer can set the suite up on Jenkins, and the answer is calm.

## Part 9: Reporting, observability and cloud grids

### Section 40: Reporters  (6 lectures, about 35 min)
The learner picks the right built-in reporter for each audience and writes their own. By the end the Orderly suite prints useful output for people, writes files for tools and posts a short message to Slack.

#### 40.1 The built-in reporters and when to use each
- **Type:** demo · **Length:** 6 min
- **Goal:** Name the built-in reporters and choose one for a terminal, a CI log and a person.
- **Why:** One report format cannot serve everyone. A long CI log wants almost nothing until something fails; a person debugging wants everything. Playwright's own default already differs: `list` locally, `dot` on CI.
- **Real example:** The same Orderly run shown through `list`, `line`, `dot`, `failures` and `html`, with one test failing so the difference is visible. `blob`, `json`, `junit`, `perfetto` and `github` are placed on a map for later lectures.
- **Analogy:** The same football match as a live commentary, a scoreline, and a full match report.
- **Demo:** Browser: the HTML report · IDE: the `reporter` line changing · Run: the same run five times with five reporters.
- **Interview questions:** 1) Which reporters are built in? 2) Which is the default locally and on CI? 3) When would you choose `failures` over `list`?
- **Sketchboard:** 1) One match, three outputs: a radio, a scoreboard, a newspaper. 2) A map with three areas: "for people", "for logs", "for tools".
- **3D scene (Three.js):** Results flow into a hub and out through several nozzles, each shaping them differently: a list of rows labelled "list", a web page labelled "HTML", a stack of sheets labelled "JUnit".
- **Docs:** https://playwright.dev/docs/test-reporters
- **Real on screen:** https://playwright.dev/docs/test-reporters at the built-in reporters list, the reporter line changing in playwright.config.ts, the same Orderly run in the real terminal with list, line, dot and failures, and the HTML report for that run.
- **Story beat:** Management wants to know how the suite is doing, and each audience needs a different kind of report.

#### 40.2 Several reporters at once, `--add-reporter`, and `onlyFailures`
- **Type:** demo · **Length:** 5 min
- **Goal:** Run more than one reporter and keep big reports small.
- **Why:** Passing `--reporter` on the command line replaces the whole configured list, which silently drops the report CI depends on. `--add-reporter` adds one. `onlyFailures` on `html`, `json` and `junit` keeps only unexpected, flaky and interrupted tests, which helps when a large suite makes a heavy report.
- **Real example:** Orderly config has `failures` plus `html`. We add `json` for one run with `--add-reporter`, then switch `onlyFailures` on and compare report size.
- **Analogy:** Adding a guest to the list, versus tearing up the list and writing one name.
- **Demo:** Browser: the full report and the failures-only report · IDE: the reporter array with options · Run: `--reporter` dropping the HTML report, then `--add-reporter` keeping it.
- **Interview questions:** 1) How do you configure two reporters? 2) What is the trap with `--reporter` on the command line? 3) What does `onlyFailures` keep?
- **Sketchboard:** 1) A guest list with one name added, next to a torn list with a single name. 2) A thick book and a thin book labeled "only what went wrong".
- **Docs:** https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/test-cli
- **Real on screen:** https://playwright.dev/docs/test-reporters at the onlyFailures part, the reporter array in the IDE, the real terminal with `--reporter` dropping the HTML report and then `--add-reporter` keeping it, and the full and failures-only reports with their folder sizes.
- **Story beat:** Management's dashboards depend on the HTML report, and one command-line flag nearly removed it.

#### 40.3 JUnit and JSON: output for other tools
- **Type:** demo · **Length:** 6 min
- **Goal:** Produce machine-readable results that CI systems, dashboards and test-management tools accept.
- **Why:** Other tools do not read Playwright's HTML. JUnit XML is the common format; JSON is for your own scripts. Every integration later in this part starts from one of these two files, so the options matter.
- **Real example:** Orderly writes `test-results/junit.xml` with `outputFile`. We look at how retries and two projects appear, switch on `includeProjectInTestName`, and read the JSON file with a ten-line script that prints the slowest tests.
- **Analogy:** A customs form: dull, but every border accepts it.
- **Demo:** Browser: none needed beyond the report for comparison · IDE: the reporter options and the XML and JSON files · Run: a run that writes both files.
- **Interview questions:** 1) Why would you add the JUnit reporter? 2) How do you tell the same test in two projects apart in JUnit? 3) JSON or JUnit: when each?
- **Sketchboard:** 1) A standard form passing through three different gates. 2) One run feeding two pipes: "for people", "for tools".
- **Docs:** https://playwright.dev/docs/test-reporters
- **VERIFY:** JUnit `addFileAttribute` and `fileRoot` are listed in the 1.66 GitHub release only: re-read docs for 1.66 before mentioning them.
- **Real on screen:** https://playwright.dev/docs/test-reporters at the junit reporter part, the real junit.xml and JSON files from an Orderly run in the IDE with retries and two projects visible, and the slowest-tests script printing in the terminal.
- **Story beat:** Every tool management buys will read Orderly's results, and they all start from JUnit or JSON.

#### 40.4 Writing a custom reporter with the Reporter API
- **Type:** demo · **Length:** 7 min
- **Goal:** Write a reporter class that reacts to run events and prints a team-specific summary.
- **Why:** When no built-in output fits, people parse the log with scripts. A reporter gets the real data: `onBegin`, `onTestEnd` with `TestCase` and `TestResult`, and `onEnd`. It runs outside the tests, so a reporter bug cannot fail a test.
- **Real example:** An Orderly summary reporter: counts by outcome using `outcome()`, the flaky tests, and each failure's first error line with its tags and annotations. It is added to the config by file path.
- **Analogy:** A scorekeeper in the stands with a notebook: watches everything, never touches the ball.
- **Demo:** Browser: the HTML report beside our summary · IDE: the reporter class, method by method · Run: a run with one failure and one flaky test.
- **Interview questions:** 1) Which methods does a custom reporter implement? 2) What is the difference between `TestCase` and `TestResult`? 3) Why put this logic in a reporter and not in `afterEach`?
- **Sketchboard:** 1) A scorekeeper in the stands with a notebook, players on the field. 2) A timeline with four flags: "run starts", "test starts", "test ends", "run ends".
- **3D scene (Three.js):** Result events leave the runner as a stream of cards labelled "begin", "test start", "test end" and "end", and a custom block catches each card and builds its own summary.
- **Docs:** https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/api/class-reporter · https://playwright.dev/docs/api/class-testcase · https://playwright.dev/docs/api/class-testresult
- **VERIFY:** The API class pages were indexed, not read end to end; confirm each method signature used against the installed types.
- **Real on screen:** https://playwright.dev/docs/api/class-reporter at onTestEnd, the reporter class in the IDE method by method beside a UML class diagram drawn from it, a real run with one failure and one flaky test, and the summary printed next to the HTML report.
- **Story beat:** Management wants a summary in the team's own words, and no built-in reporter prints it.

#### 40.5 A Slack notification from the custom reporter
- **Type:** demo · **Length:** 6 min
- **Goal:** Post one short message to a Slack channel when the main-branch run ends.
- **Why:** Nobody opens CI to check a nightly run. A message that says what failed and links to the report gets read. One message per run from `onEnd`, not one per test, or the channel gets muted.
- **Real example:** The Orderly reporter from 40.4 posts counts, the failed test titles and the report link. It only sends on the main branch and when the webhook secret exists. We also show that ready-made options exist: the `playwright-slack-report` package and Allure 3's `slack` plugin.
- **Analogy:** One clear text from the night guard in the morning, not a phone call for every door checked.
- **Demo:** Browser: the Slack channel with the message · IDE: the `onEnd` method and the secret in the workflow · Run: a CI run that posts.
- **Interview questions:** 1) How would you notify a team about test failures? 2) Why send from `onEnd`? 3) What do you do when shards each try to notify?
- **Sketchboard:** 1) A night guard sending one message at sunrise. 2) A phone buried under notifications, crossed out.
- **Docs:** https://playwright.dev/docs/api/class-reporter · https://www.npmjs.com/package/playwright-slack-report
- **VERIFY:** Slack's webhook setup and message format are not in the research files; read Slack's docs and post a real message before scripting. Needs a free Slack workspace.
- **Real on screen:** The Slack channel with the real message from a main-branch CI run, workspace name blurred, the onEnd method and the secret in the workflow in the IDE, and https://www.npmjs.com/package/playwright-slack-report as the ready-made option.
- **Story beat:** Nobody at Orderly opens CI at night, so the morning Slack message must say what failed.

#### 40.6 Interview corner: reporters
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain reporter choices and the Reporter API in a few sentences each.
- **Why:** Reporting questions test whether you think about the people who read results, not only the tests.
- **Real example:** Answers refer to the Orderly reporter setup built in this section.
- **Analogy:** One match, many audiences.
- **Demo:** none
- **Interview questions:** 1) Which reporters do you run locally and in CI, and why? 2) How do you run several reporters? 3) What is the `blob` reporter for? 4) How would you write a custom reporter? 5) How do results get into a tool that only reads JUnit? 6) How do you keep notifications from becoming noise?
- **Sketchboard:** 1) Radio, scoreboard and newspaper again with question marks. 2) A scorekeeper's notebook with four tabs.
- **Docs:** https://playwright.dev/docs/test-reporters
- **Real on screen:** Five to ten second clips, one per card: the reporters in the terminal, the `--add-reporter` run, the JUnit file, the custom reporter's summary and the Slack message, with https://playwright.dev/docs/test-reporters shown once.
- **Story beat:** Asked in an interview how results are reported, the engineer describes Orderly's audiences, not just flags.

### Section 41: Allure reports  (7 lectures, about 41 min)
The learner adds Allure to the Orderly suite, enriches results with steps and labels, and publishes a report with history from GitHub Actions. By the end they can say plainly when Allure is worth it and when the built-in HTML report is enough. Everything here is free and needs no account.

#### 41.1 Allure Report 2 and Allure Report 3
- **Type:** concept · **Length:** 5 min
- **Goal:** Tell the two Allure generations apart and pick one for a new project.
- **Why:** Most tutorials show Allure 2, a Java command-line tool. Allure 3 is a TypeScript rewrite installed from npm with a plugin system and a config file. Mixing instructions from both is the usual reason a setup fails.
- **Real example:** For Orderly we use Allure 3 because the project is already Node, and we note its requirement of Node 22.18 or newer. Allure 2 stays relevant for teams that already have it.
- **Analogy:** The same magazine printed by an old press and a new one: same articles, different machine and different buttons.
- **Demo:** none
- **Interview questions:** 1) What is the difference between Allure 2 and Allure 3? 2) What are the two parts of any Allure setup? 3) Is Allure a paid product?
- **Sketchboard:** 1) Two printing presses, old and new, printing the same magazine. 2) Two boxes with an arrow: "results from the tests", then "report made from results".
- **Docs:** https://allurereport.org/docs/v3/ · https://allurereport.org/docs/v3/install/ · https://allurereport.org/docs/playwright/
- **Real on screen:** https://allurereport.org/docs/v3/ at its introduction, https://allurereport.org/docs/v3/install/ at the Node requirement, and a real Allure 3 report of an Orderly run opened in Chrome.
- **Story beat:** Management asks for an Allure dashboard, and the first choice is which Allure.

#### 41.2 Setting up `allure-playwright`
- **Type:** demo · **Length:** 6 min
- **Goal:** Add the Allure reporter, generate a report and open it.
- **Why:** The reporter only writes raw results; a second tool turns them into a report. People expect a report after the test run and find a folder of JSON. Keeping the built-in reporters alongside means nothing is lost.
- **Real example:** Orderly config gains `allure-playwright` next to `line`, with `resultsDir`. After a run we generate and open the report with the Allure 3 command-line tool and its `awesome` plugin.
- **Analogy:** The camera takes the negatives; the lab makes the prints.
- **Demo:** Browser: the Allure report's overview and a test page · IDE: the reporter entry and the Allure config file · Run: the test run, then `generate` and `open`.
- **Interview questions:** 1) What does `allure-playwright` produce? 2) Why are there two steps? 3) Which Playwright version does the current reporter need?
- **Sketchboard:** 1) A camera, a roll of negatives, a photo lab, finished prints. 2) Two reporters side by side writing in two notebooks.
- **Docs:** https://allurereport.org/docs/playwright/ · https://allurereport.org/docs/v3/configure/
- **VERIFY:** `allure-playwright` 3.16.0 declares `@playwright/test >=1.62.0`; confirm it runs on 1.66. Config file name and plugin options as accepted by the installed `allure` version.
- **Real on screen:** https://allurereport.org/docs/playwright/ at the installation part, the reporter entry and the Allure config in the IDE, the real terminal running the tests then generate and open, and the Allure report's overview and one test page in Chrome.
- **Story beat:** The first Allure report for management turns out to be a folder of JSON until a second tool prints it.

#### 41.3 Steps, labels and attachments
- **Type:** demo · **Length:** 6 min
- **Goal:** Make an Allure test page readable by someone who did not write the test.
- **Why:** A raw list of clicks means little to a manager. Named steps, an owner, tags and attached files tell the story. The reporter's `detail` option hides automatic hook steps so the page is not buried in noise.
- **Real example:** The Orderly "create order" test gets business-level steps, an owner label, tags, and an attachment of the downloaded invoice. We use the runtime API from `allure-js-commons` and show the label-in-title form as the alternative.
- **Analogy:** A photo album with captions and names, instead of a shoebox of loose photos.
- **Demo:** Browser: the order form flow, then the Allure test page with steps and the attachment · IDE: the test with steps and labels · Run: the run and the regenerated report.
- **Interview questions:** 1) How do you make reports readable for non-engineers? 2) What would you attach to a failed test? 3) What is the risk of putting Allure calls directly in every test?
- **Sketchboard:** 1) A shoebox of photos next to an album with captions. 2) A test drawn as a staircase with named steps.
- **Docs:** https://allurereport.org/docs/playwright/
- **VERIFY:** Whether Playwright's own `test.step` and attachments appear in Allure without the Allure API; run and check, so the framework can keep Allure calls in one place.
- **Real on screen:** https://allurereport.org/docs/playwright/ at the runtime API part, Orderly's order form flow in Chrome, the test with steps and labels in the IDE, and the regenerated Allure test page with its steps, owner, tags and the invoice attachment.
- **Story beat:** A manager could not read the raw list of clicks, so the order test gets steps and an owner.

#### 41.4 History and trends, and their limits
- **Type:** demo · **Length:** 6 min
- **Goal:** Show how results change over runs and know what the history can and cannot tell you.
- **Why:** One report says what failed today. History says whether it has been failing all week. But history only exists if you carry a file from run to run, and it is a trend view, not a flaky-test detector.
- **Real example:** Orderly on Allure 3: one JSONL file at `historyPath`, appended by default, with `historyBaseUrl` linking to older reports. For comparison, Allure 2 copies a history folder into the results before generating and keeps up to 20 runs. We run three times with one test changing state.
- **Analogy:** A diary works only if you bring the same diary every day.
- **Demo:** Browser: the trend and a test's history · IDE: the Allure config with the history settings · Run: three runs and generates in a row.
- **Interview questions:** 1) What does a trend report give you that a single report does not? 2) How does Allure keep history between runs? 3) What happens to history on a fresh CI runner?
- **Sketchboard:** 1) A diary with a row of daily ticks and crosses. 2) A clean rented kitchen with no diary on the shelf.
- **Docs:** https://allurereport.org/docs/history-and-retries/ · https://allurereport.org/docs/v3/configure/
- **Real on screen:** https://allurereport.org/docs/history-and-retries/ at the history part, the history settings in the Allure config, three real runs in the terminal, and the trend and one test's history in the Allure report.
- **Story beat:** Management asks whether a test has failed all week, and the report needs a diary to answer.

#### 41.5 Publishing Allure to GitHub Pages from Actions
- **Type:** demo · **Length:** 7 min
- **Goal:** Publish the Allure report on every main-branch run with history kept.
- **Why:** The official Allure 3 recipe for GitHub Pages says it does not carry history between runs. The official Allure 2 recipe does, through a third-party action. We keep Allure 3 and persist the history file ourselves, and say clearly that this part is our build.
- **Real example:** The Orderly workflow: install the Allure tool, restore the history file from the `gh-pages` branch, `generate`, then publish with `peaceiris/actions-gh-pages`. It needs `contents: write`. We also show the Allure action that posts a summary on pull requests.
- **Analogy:** The newspaper archive: today's paper goes on the stand, and a copy goes into the same binder as yesterday's.
- **Demo:** Browser: the published report with its trend, the pull-request summary · IDE: the workflow job · Run: two CI runs, the second showing history.
- **Interview questions:** 1) How do you publish a report from CI? 2) Why does history need extra work on CI? 3) What permissions does the publishing job need?
- **Sketchboard:** 1) A newsstand with today's paper and a binder of past papers behind it. 2) An arrow loop: "fetch old history", "make report", "publish", "save history".
- **Docs:** https://allurereport.org/docs/guides/github-pages/ · https://github.com/allure-framework/allure-action
- **VERIFY:** Persisting `history.jsonl` across runs is a course build, not a documented recipe: run it at least three times. Check action versions (`peaceiris/actions-gh-pages` v4, `allure-framework/allure-action`). Pages on private repos may need a paid GitHub plan.
- **Real on screen:** https://allurereport.org/docs/guides/github-pages/ at the Allure 3 recipe and its no-history note, https://github.com/allure-framework/allure-action, the workflow job in the IDE, two real CI runs, and the published report with its trend in Chrome.
- **Story beat:** Management wants the Allure dashboard on a link that keeps its history between runs.

#### 41.6 Environment, categories, and Allure versus the HTML report
- **Type:** demo · **Length:** 6 min
- **Goal:** Add run context to the report and decide which report a team needs.
- **Why:** "Failed where, on which build?" is the first question on any shared report. Past that, Allure is not automatically better: the Playwright HTML report has the trace one click away, the Speedboard and needs nothing extra. Allure wins on history, grouping and readers who are not engineers.
- **Real example:** Orderly passes `environmentInfo` (browser project, app version from the version endpoint, base URL). Then the same failed run is opened in both reports and we count clicks to the cause.
- **Analogy:** A workshop manual for the mechanic and a service history booklet for the owner: both useful, for different readers.
- **Demo:** Browser: Allure's environment panel and grouping, then the HTML report and trace for the same failure · IDE: the reporter options · Run: one run producing both.
- **Interview questions:** 1) When would you choose Allure over the built-in report? 2) When is the built-in report enough? 3) What context should every shared report carry?
- **Sketchboard:** 1) A mechanic with a manual and a car owner with a booklet. 2) A scale: "history and readers" on one side, "trace and zero setup" on the other.
- **Docs:** https://allurereport.org/docs/playwright/ · https://playwright.dev/docs/test-reporters
- **VERIFY:** Allure "categories" (grouping failures by type) are not described in the research file: read the Allure 3 docs for whether and how they are configured, or drop them from the title. `environmentInfo` keeps only the latest run's values when results are merged.
- **Real on screen:** Allure's environment panel and grouping for a failed Orderly run, then the Playwright HTML report and trace for the same failure with the clicks counted on screen, and https://playwright.dev/docs/test-reporters at the html reporter part.
- **Story beat:** Managers and engineers argue over which report to keep, so the same failure is opened in both.

#### 41.7 Interview corner: Allure
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain an Allure setup and its trade-offs without notes.
- **Why:** Allure is on many job descriptions. Interviewers want to hear that you know how it works and where it stops.
- **Real example:** Answers use the Orderly pipeline that publishes to GitHub Pages.
- **Analogy:** Negatives and prints, and the diary you have to bring.
- **Demo:** none
- **Interview questions:** 1) How does Allure work with Playwright? 2) Allure 2 or 3, and why? 3) How do you add steps and attachments? 4) How do you keep history in CI? 5) What is Allure TestOps and is it needed? 6) Allure or the Playwright HTML report?
- **Sketchboard:** 1) Camera, negatives, lab, prints with question marks. 2) The diary on a shelf.
- **Docs:** https://allurereport.org/docs/playwright/ · https://qameta.io/pricing/
- **Real on screen:** Five to ten second clips, one per card: the generated Allure report, the steps and attachment, the trend after three runs, the published Pages report, and https://qameta.io/pricing/ for TestOps.
- **Story beat:** In an interview, the engineer explains the Allure dashboard built for Orderly's managers, and where it stops.

### Section 42: Datadog Test Optimization  (5 lectures, about 29 min)
The learner sends Orderly test results to Datadog and uses the flaky-test features that work with Playwright. This is a paid product with a trial and no free tier; every lecture says what was verified, what is not supported and what it costs.

#### 42.1 What test observability is for
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain what a test-analytics product adds on top of reports.
- **Why:** A report describes one run. Questions like "which tests got flaky this month" or "which got slower" need results stored over weeks and queried. You can build that yourself from JSON files; teams buy it when they do not want to run it. This section needs a Datadog account (trial, then paid).
- **Real example:** Three weeks of Orderly nightly runs: one test fails once in ten runs. No single report shows it; a stored history does.
- **Analogy:** One blood-pressure reading versus a chart of readings over a year.
- **Demo:** none
- **Interview questions:** 1) What is the difference between a test report and test observability? 2) Which questions need history across runs? 3) When is such a product not worth paying for?
- **Sketchboard:** 1) A single reading on a slip of paper next to a year-long chart with one spike circled. 2) Many small report books flowing into one filing cabinet with a search handle.
- **Docs:** https://docs.datadoghq.com/tests/
- **Real on screen:** https://docs.datadoghq.com/tests/ at its overview, then the Datadog test runs view with stored Orderly nightly runs and the one intermittent failure, recorded inside the trial, account blurred.
- **Story beat:** Management asks which tests got flaky this month, and no single report can answer that.

#### 42.2 Setup: `dd-trace` in agentless mode on GitHub Actions
- **Type:** demo · **Length:** 7 min
- **Goal:** Report Orderly test runs to Datadog from a GitHub-hosted runner.
- **Why:** Hosted runners have no Datadog agent, so the tracer sends directly. Two traps cost people an afternoon: the API key alone does not switch agentless mode on, and `NODE_OPTIONS` set for the whole job breaks `npm ci` because the tracer is not installed yet.
- **Real example:** The Orderly test step gets `NODE_OPTIONS` loading `dd-trace/ci/init`, `DD_CIVISIBILITY_AGENTLESS_ENABLED`, `DD_API_KEY` from a secret, `DD_SITE` and a session name. Runs appear in Datadog with duration, status and git data.
- **Analogy:** No post office in the village, so the letter goes by courier straight to the city.
- **Demo:** Browser: the Datadog test runs view with an Orderly run · IDE: the workflow step and its variables · Run: the job-level mistake failing at `npm ci`, then the corrected run.
- **Interview questions:** 1) How do test results get from CI to Datadog? 2) What does agentless mode mean? 3) Why set the tracer only on the test step?
- **Sketchboard:** 1) A village with no post office and a courier riding to the city. 2) Two switches labeled "key" and "direct mode", both needed for the lamp.
- **Docs:** https://docs.datadoghq.com/tests/setup/javascript/ · https://github.com/DataDog/test-visibility-github-action
- **VERIFY:** Paid product, trial only. `dd-trace` 6 needs Node 22+ and lists Playwright 1.38.0 or newer; confirm it instruments Playwright 1.66 in a real run.
- **Real on screen:** https://docs.datadoghq.com/tests/setup/javascript/ at the agentless part, https://github.com/DataDog/test-visibility-github-action, the workflow step in the IDE, the real job failing at npm ci and then the corrected run, and the Orderly run in Datadog, recorded inside the trial, account blurred.
- **Story beat:** Management signs a Datadog trial, and Orderly's runs must reach it from GitHub's hosted runners.

#### 42.3 Flaky-test features that support Playwright
- **Type:** demo · **Length:** 6 min
- **Goal:** Switch on the Datadog features that the docs confirm for Playwright and see them act on a flaky test.
- **Why:** Vendor pages list everything for "JavaScript". We use only what the docs name for Playwright: Early Flake Detection, which retries new tests up to 10 times, and Auto Test Retries with its two environment variables. These overlap with Playwright's own retries, so you choose one owner.
- **Real example:** A new Orderly toast test that fails sometimes is pushed. Datadog retries it, marks it flaky and shows it in Flaky Test Management, where it can be quarantined. Failure screenshots are uploaded with the screenshot variable.
- **Analogy:** A new employee on probation: watched more closely in the first weeks than the veterans.
- **Demo:** Browser: the flaky test's page and its states in Datadog · IDE: the workflow variables and the test · Run: the CI run with Datadog's extra attempts.
- **Interview questions:** 1) How can a tool detect that a new test is flaky before it hurts? 2) Who should own retries: the runner or the platform? 3) What does quarantine mean in a test platform?
- **Sketchboard:** 1) A new worker with a "first weeks" badge and a supervisor with a clipboard. 2) Four boxes in a row: "active", "quarantined", "disabled", "fixed".
- **Docs:** https://docs.datadoghq.com/tests/flaky_tests/early_flake_detection/ · https://docs.datadoghq.com/tests/flaky_tests/auto_test_retries/ · https://docs.datadoghq.com/tests/flaky_management/
- **VERIFY:** Paid product, trial only. Quarantine, disable and attempt-to-fix are documented for JavaScript, not for Playwright by name: test each on Playwright before showing it. Media upload needs `dd-trace` 6.21.0 or newer.
- **Real on screen:** https://docs.datadoghq.com/tests/flaky_tests/early_flake_detection/ and https://docs.datadoghq.com/tests/flaky_management/, the CI run with Datadog's extra attempts, and the flaky toast test's page in Datadog, recorded inside the trial, account blurred. Quarantine is shown only if it works for Playwright.
- **Story beat:** A new toast test is flaky from day one, and management wants it caught before it hurts.

#### 42.4 What is not supported, and what it costs
- **Type:** demo · **Length:** 6 min
- **Goal:** State Datadog's limits for Playwright and its price before recommending it.
- **Why:** The pricing page leads with Test Impact Analysis, and it does not work with Playwright: the supported list is jest, mocha, cucumber-js, cypress and vitest. Buying on that promise is the expensive mistake. There is no free tier.
- **Real example:** We try the fallback, uploading Orderly's JUnit file with `datadog-ci`, and list what is lost that way: traces and most advanced features, plus different variable names for the key. Prices from the list: 20 dollars per active committer per month on annual billing, 24 monthly, 29 on demand. Browser activity shows only if the app has Datadog RUM.
- **Analogy:** Reading the "not included" list on the box before you pay.
- **Demo:** Browser: the docs compatibility list and the price list page; the thinner JUnit-uploaded run · IDE: the upload step with `if: always()` · Run: the upload.
- **Interview questions:** 1) What would you check before buying a test-analytics tool? 2) What do you lose with JUnit upload compared to native instrumentation? 3) How is Datadog Test Optimization priced?
- **Sketchboard:** 1) A product box with a big front label and a small "not included" list on the back under a magnifying glass. 2) A price tag attached to a group of people labeled "committers".
- **Docs:** https://docs.datadoghq.com/tests/test_impact_analysis/setup/javascript/ · https://docs.datadoghq.com/tests/setup/junit_xml/ · https://www.datadoghq.com/pricing/list/
- **VERIFY:** Trial length is not stated on the pricing page (14 days is unverified). Re-read prices and the Test Impact Analysis compatibility list on recording day. No Datadog way to run Playwright code as a Synthetic test was found: unverified, say only that.
- **Real on screen:** https://docs.datadoghq.com/tests/test_impact_analysis/setup/javascript/ at its compatibility list, https://www.datadoghq.com/pricing/list/ at Test Optimization, the upload step in the IDE, and the thinner JUnit-uploaded run in Datadog, recorded inside the trial, account blurred.
- **Story beat:** Before management buys Datadog for Orderly, the engineer reads the not-included list and the price aloud.

#### 42.5 Interview corner: test observability
- **Type:** interview · **Length:** 5 min
- **Goal:** Discuss test analytics as a decision, with benefits, limits and cost.
- **Why:** Senior interviews ask "would you buy it?" more than "how do you set it up?".
- **Real example:** Answers use the Orderly flaky test and the price list.
- **Analogy:** The year-long chart, and the "not included" list.
- **Demo:** none
- **Interview questions:** 1) What does test observability give you beyond reports? 2) How does Datadog collect Playwright results? 3) Which Datadog test features work with Playwright and which do not? 4) How would you track flaky tests without a paid tool? 5) How is it priced and who counts as a user?
- **Sketchboard:** 1) The chart with the circled spike and a question mark. 2) A scale with "time saved" and "monthly bill".
- **Docs:** https://docs.datadoghq.com/tests/ · https://www.datadoghq.com/pricing/list/
- **Real on screen:** Five to ten second clips, one per card: the Datadog runs view, the agentless step, the flaky test page, the compatibility list and https://www.datadoghq.com/pricing/list/, all recorded inside the trial, account blurred.
- **Story beat:** Asked whether to buy test observability, the engineer weighs Orderly's flaky test against the monthly bill.

### Section 43: BrowserStack  (6 lectures, about 35 min)
The learner runs the Orderly suite on BrowserStack's browsers and real mobile devices, including against an app on localhost. BrowserStack is paid after a small one-time trial, so the section is planned to fit inside it and ends with an honest look at limits.

#### 43.1 Why a cloud grid at all
- **Type:** concept · **Length:** 5 min
- **Goal:** Say what a cloud grid gives you that Playwright's own browsers do not, and what it does not.
- **Why:** Playwright already ships Chromium, Firefox and WebKit, so most teams do not need a grid for coverage. The real reasons are real Windows and macOS machines, real phones, and branded browsers. A grid is slower and costs money, so it runs a small set, not everything. Needs a BrowserStack account (trial, then paid).
- **Real example:** Orderly's responsive layout passes on emulated mobile. A customer reports a problem on a real Android phone. That is the case a grid is for.
- **Analogy:** You own a good toolbox; you rent the crane only for the day you need a crane.
- **Demo:** none
- **Interview questions:** 1) Playwright bundles three browsers: why would anyone pay for a grid? 2) What is the difference between emulating a phone and using a real one? 3) Which tests would you send to a grid?
- **Sketchboard:** 1) A home toolbox next to a rented crane with a day ticket. 2) A drawing of a phone outline labeled "pretend" beside a real phone in a hand labeled "real".
- **3D scene (Three.js):** A local machine with three browsers grows into a cloud grid of many device blocks in different shapes and sizes, each lighting up as tests are sent to it.
- **Docs:** https://www.browserstack.com/docs/automate/playwright/overview
- **Real on screen:** https://www.browserstack.com/docs/automate/playwright/overview at its opening, then Orderly's responsive layout on an emulated phone in Chrome DevTools device mode beside a real Android session video in the BrowserStack dashboard, recorded inside the trial, account blurred.
- **Story beat:** A customer reports an Orderly bug on a real Android phone, and emulation on the laptop cannot reproduce it.

#### 43.2 The SDK and `browserstack.yml`: first run and the dashboard
- **Type:** demo · **Length:** 7 min
- **Goal:** Run existing Orderly tests on BrowserStack without changing test code, and find the session afterwards.
- **Why:** The older way was building a long connection URL with capabilities by hand. The SDK reads one `browserstack.yml` and wraps the normal test command, so the tests stay the same and the vendor part stays in one file.
- **Real example:** Install the SDK, generate the yml, list two `platforms` (Windows Chrome and macOS WebKit), set `projectName` and `buildName`, and run the smoke set. In the dashboard we open the session's video and logs.
- **Analogy:** A travel adapter: the appliance does not change, only the plug in between.
- **Demo:** Browser: the BrowserStack dashboard with the build and one session · IDE: `browserstack.yml` and the npm script · Run: the SDK command in the terminal, then in CI with secrets.
- **Interview questions:** 1) How do Playwright tests connect to BrowserStack? 2) What goes in `browserstack.yml`? 3) Why keep `buildName` stable between runs?
- **Sketchboard:** 1) An appliance, a travel adapter, a foreign wall socket. 2) One settings card with four fields: "who", "where", "project", "build".
- **Docs:** https://www.browserstack.com/docs/automate/playwright/getting-started/nodejs · https://www.browserstack.com/docs/automate/playwright/playwright-capabilities
- **VERIFY:** Paid after trial; every run spends trial minutes, so record in one take. The npm README of the SDK does not mention Playwright; follow the web docs. Confirm the yml keys the generated file contains.
- **Real on screen:** https://www.browserstack.com/docs/automate/playwright/getting-started/nodejs at the SDK setup part, browserstack.yml in the IDE, the SDK command in the real terminal, then the BrowserStack dashboard with the build and one session's video and logs, recorded inside the trial, account blurred.
- **Story beat:** Customers use Safari and Windows, so Orderly's smoke set goes to a cloud grid without changing a test.

#### 43.3 BrowserStack Local: reaching Orderly on localhost
- **Type:** demo · **Length:** 6 min
- **Goal:** Test an app that is not on the public internet from a cloud browser.
- **Why:** The cloud browser cannot see your localhost or your CI runner's. Deploying the app somewhere public just for tests is the tempting workaround. A tunnel lets the remote browser reach the app where it already runs.
- **Real example:** Orderly runs on the laptop, started by `webServer`. With `browserstackLocal: true` the SDK starts the tunnel and the Windows Chrome session loads the local login page. Then the same in GitHub Actions, where Orderly runs on the runner.
- **Analogy:** A private phone line from the rented office back to your own desk.
- **Demo:** Browser: the dashboard video showing local Orderly inside a remote browser · IDE: the one yml line and the unchanged config · Run: a run without the tunnel failing to load, then with it.
- **Interview questions:** 1) How does a cloud browser reach an app on localhost? 2) What are the risks of a tunnel into your network? 3) Where does the tunnel start in a CI run?
- **Sketchboard:** 1) A cloud with a browser icon, a laptop, and a tube connecting them. 2) The same picture with a wall and no tube, the browser showing a blank page.
- **3D scene (Three.js):** A secure tunnel labelled "Local" stretches from a cloud grid to a laptop block running the app, and packets travel through it to reach the app privately.
- **Docs:** https://www.browserstack.com/docs/automate/playwright/getting-started/nodejs
- **VERIFY:** Paid after trial. Whether `localhost` works as the address on every platform, including mobile devices, through the tunnel: run and note.
- **Real on screen:** https://www.browserstack.com/docs/automate/playwright/getting-started/nodejs at the browserstackLocal setting, the one yml line in the IDE, the run failing without the tunnel and passing with it, and the dashboard video of local Orderly /login in a remote browser, recorded inside the trial, account blurred.
- **Story beat:** Orderly runs on a laptop and a CI runner, and the cloud browsers must reach it without making it public.

#### 43.4 Real mobile browsers and parallel sessions
- **Type:** demo · **Length:** 6 min
- **Goal:** Run Orderly on a real Android device and understand what parallel sessions you are paying for.
- **Why:** Device emulation changes viewport and user agent; it is still a desktop browser engine. BrowserStack's list has Chrome on real Android devices and Safari on iPhone and iPad. Parallel sessions are the unit of the price plan: the plan, not your `workers` setting, decides how many run at once.
- **Real example:** Orderly's responsive layout test on a real Android phone from the supported list, then two platforms at once. We watch them queue when the plan allows one parallel.
- **Analogy:** A flight simulator versus an hour in the real aircraft, and the number of aircraft you rented.
- **Demo:** Browser: the device session video in the dashboard · IDE: a `platforms` entry with `deviceName` · Run: the run with sessions running or queued.
- **Interview questions:** 1) What does a real device find that emulation does not? 2) What is a parallel session on a cloud grid? 3) How do workers, shards and vendor parallels relate?
- **Sketchboard:** 1) A flight simulator pod beside a real small aircraft. 2) Three cars waiting at one toll booth.
- **3D scene (Three.js):** Test cards fan out to a wall of real phones and tablets in the cloud, many sessions lighting up at once, each screen blank or showing one app icon.
- **Docs:** https://www.browserstack.com/docs/automate/playwright/browsers-and-os
- **VERIFY:** Paid after trial. iOS Safari through Playwright is listed but its exact mechanics are unverified: run on a real iPhone before promising it. How many parallels the trial gives and the yml key that sets parallels are not in the research file.
- **Real on screen:** https://www.browserstack.com/docs/automate/playwright/browsers-and-os at the Android rows, the platforms entry in the IDE, and the dashboard with the real Android session video and sessions queued, recorded inside the trial, account blurred. No iPhone session is promised unless it runs.
- **Story beat:** Customers browse Orderly on phones, so the responsive test runs on a real Android device.

#### 43.5 Limits, version lag and cost
- **Type:** concept · **Length:** 6 min
- **Goal:** List BrowserStack's limits for Playwright and its price before choosing it.
- **Why:** A grid is never on the newest Playwright on release day. On the research day npm had 1.66 and BrowserStack's table stopped at 1.65, two versions at a time. If your suite uses a brand-new feature, the grid run breaks, so the remote version is pinned.
- **Real example:** For Orderly: pin the remote Playwright version; note that from 1.57 tests run on Chrome instead of Chromium and that WebKit was removed on macOS Ventura and Sonoma. Cost: a one-time trial of about 60 to 100 Automate minutes, then from 99 dollars a month for desktop and 175 for desktop and mobile on annual billing, each from one parallel. Open-source projects can apply for a free plan.
- **Analogy:** A rental car is never this year's model on launch day, and the meter is running.
- **Demo:** none
- **Interview questions:** 1) What breaks when your local Playwright is newer than the grid's? 2) How do you keep grid costs under control? 3) What would you check in a vendor's support table before signing?
- **Sketchboard:** 1) A rental car lot with last year's models and a calendar. 2) A taxi meter next to a small pile of trial coins.
- **Docs:** https://www.browserstack.com/docs/automate/playwright/browsers-and-os · https://www.browserstack.com/pricing · https://www.browserstack.com/open-source · https://www.browserstack.com/support/faq/plans-pricing/plans/what-do-i-get-with-a-free-trial
- **VERIFY:** Exact trial minutes (the FAQ says 60, an older blog 100). Highest supported Playwright version and all prices on recording day.
- **Real on screen:** https://www.browserstack.com/docs/automate/playwright/browsers-and-os at the supported versions table, https://www.browserstack.com/pricing at the Automate plans, https://www.browserstack.com/open-source, and https://www.browserstack.com/support/faq/plans-pricing/plans/what-do-i-get-with-a-free-trial, each captured on recording day.
- **Story beat:** Before management signs a grid contract, the engineer checks the version table and the meter.

#### 43.6 Interview corner: cloud grids with BrowserStack
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain when and how to use a cloud grid with Playwright.
- **Why:** "Have you used BrowserStack?" really asks whether you know what to send there and what it costs.
- **Real example:** Answers use the Orderly smoke set, the tunnel and the real Android run.
- **Analogy:** Toolbox and rented crane.
- **Demo:** none
- **Interview questions:** 1) Why use a cloud grid with Playwright? 2) How does the BrowserStack SDK integrate? 3) How do you test a localhost app on a grid? 4) Emulated versus real device? 5) What is version lag and how do you handle it? 6) How do you decide which tests run on the grid?
- **Sketchboard:** 1) Toolbox and crane with question marks. 2) The tunnel tube drawing.
- **Docs:** https://www.browserstack.com/docs/automate/playwright/overview
- **Real on screen:** Five to ten second clips, one per card: the dashboard session, browserstack.yml, the tunnel run, the real Android video, and https://www.browserstack.com/docs/automate/playwright/overview, recorded inside the trial, account blurred.
- **Story beat:** An interviewer asks whether the engineer has used BrowserStack, and the answer is what Orderly sent there and why.

### Section 44: Sauce Labs  (5 lectures, about 29 min)
The learner runs Orderly on Sauce Labs and sees how its model differs from BrowserStack's. Sauce Labs is paid after a 28-day, 60-minute trial; the section ends with a plain comparison of four ways to get more browsers.

#### 44.1 The `saucectl` model: your tests run inside Sauce
- **Type:** demo · **Length:** 6 min
- **Goal:** Explain how `saucectl` runs Playwright and write its config file.
- **Why:** People assume Sauce works like a remote browser. It does not: `saucectl` bundles the project, uploads it and runs it inside a Sauce virtual machine. That is why the Playwright version, the report and the network all behave differently from a local run. Needs a Sauce Labs account (trial, then paid).
- **Real example:** `.sauce/config.yml` for Orderly: `kind: playwright`, a `region`, `concurrency`, a supported `playwright.version`, and one suite on Windows with `chromium`. We run `saucectl run` against the hosted Orderly copy.
- **Analogy:** You do not phone the chef with instructions; you mail the whole recipe box and they cook it in their kitchen.
- **Demo:** Browser: the Sauce test result page · IDE: the config file narrated key by key · Run: `saucectl run` in the terminal.
- **Interview questions:** 1) How does `saucectl` differ from connecting to a remote browser? 2) What does that mean for your Playwright version? 3) What is in a `saucectl` suite?
- **Sketchboard:** 1) A recipe box being mailed to a distant kitchen. 2) Two pictures: a long cable to a far browser, versus a parcel travelling.
- **3D scene (Three.js):** A box of tests is packed and shipped into a cloud building labelled "Sauce Labs", where the tests run inside, and only the results fly back out.
- **Docs:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/quickstart/ · https://docs.saucelabs.com/web-apps/automated-testing/playwright/yaml/
- **VERIFY:** Paid after trial; trial is 60 minutes, record in one take. The course config targets 1.66 and Sauce's table stopped at 1.63.0: confirm which Orderly tests run on that version, and whether a separate config is needed.
- **Real on screen:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/yaml/ at the suites part, .sauce/config.yml in the IDE, `saucectl run` in the real terminal, and the Sauce test result page for the Orderly suite, recorded inside the trial, account blurred.
- **Story beat:** Management wants a second grid quote, so Orderly's suite is mailed to Sauce Labs to run in its kitchen.

#### 44.2 Sauce Connect and getting results back
- **Type:** demo · **Length:** 6 min
- **Goal:** Reach a local Orderly from Sauce and collect the run's files.
- **Why:** The tests run in Sauce's machine, so localhost there is Sauce's machine, not yours. A Sauce Connect tunnel named in the config bridges that. Results do not land in your folder either; you ask for them as downloaded artifacts.
- **Real example:** Orderly runs locally; the config's `tunnel` block names a running tunnel. The `artifacts` block downloads the JUnit file after the run. In GitHub Actions we use the `saucectl` run action with the two secrets.
- **Analogy:** The distant kitchen needs a delivery hatch to your pantry, and you have to ask them to send the photos back.
- **Demo:** Browser: the Sauce result page with the tunnel in use · IDE: the `tunnel` and `artifacts` blocks, the workflow step · Run: tunnel start, `saucectl run`, downloaded files.
- **Interview questions:** 1) Why is a tunnel needed even though tests run "in the cloud"? 2) How do you get reports back from Sauce? 3) How would you run this from CI?
- **Sketchboard:** 1) Two kitchens far apart with a hatch and a conveyor between them. 2) An envelope of photos travelling back.
- **3D scene (Three.js):** A tunnel labelled "Sauce Connect" links the cloud building to the local app, and a result box travels back to the laptop along a separate path.
- **Docs:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/yaml/ · https://github.com/saucelabs/saucectl-run-action
- **VERIFY:** Paid after trial. How to install and start Sauce Connect is not in the research file: read Sauce's docs and run it. How Orderly is started in this model (the app must be running on your side of the tunnel).
- **Real on screen:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/yaml/ at the tunnel and artifacts parts, https://github.com/saucelabs/saucectl-run-action, the workflow step in the IDE, the run and the downloaded files in the terminal, and the Sauce result page, recorded inside the trial, account blurred.
- **Story beat:** Sauce's machines cannot see Orderly on the laptop, so a tunnel and a return path are needed.

#### 44.3 Limits, version lag and cost
- **Type:** concept · **Length:** 6 min
- **Goal:** List what does not work on Sauce with Playwright and what it costs.
- **Why:** The limits here are bigger than on other grids and they are documented, so there is no excuse for finding them late. On the research day Sauce's newest supported Playwright was 1.63.0 while npm had 1.66.0: three minor versions behind.
- **Real example:** For Orderly: the docs say the HTML reporter and Trace Viewer will not work as expected; no `launchOptions` in projects; test names with non-ASCII characters or emoji are rejected; Firefox and WebKit have gaps on some macOS and Windows versions. The other route, Playwright over Sauce's Selenium Grid hub, is Chrome and Edge only. Trial: 28 days, 60 minutes, 3 concurrent machines, no card.
- **Analogy:** Renting a furnished flat: read the house rules before you move your piano.
- **Demo:** none
- **Interview questions:** 1) What are the trade-offs of running tests inside the vendor's machine? 2) What do you do when the vendor is three versions behind? 3) Which Playwright features would you miss most on Sauce?
- **Sketchboard:** 1) A flat door with a list of house rules and a piano on the pavement. 2) A ladder with rungs numbered by version, the vendor three rungs below.
- **Docs:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/limitations/ · https://docs.saucelabs.com/web-apps/automated-testing/playwright/ · https://docs.saucelabs.com/web-apps/automated-testing/playwright/selenium-grid · https://saucelabs.com/pricing · https://saucelabs.com/signup
- **VERIFY:** Whether the self-serve plan (39 dollars a month annual, 49 monthly) includes `saucectl` Playwright automation is unverified: ask Sauce or test on a paid plan. Re-read the supported-versions table on recording day.
- **Real on screen:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/limitations/ at the HTML reporter and Trace Viewer note, https://docs.saucelabs.com/web-apps/automated-testing/playwright/ at the supported versions table, https://saucelabs.com/pricing and https://saucelabs.com/signup, captured on recording day.
- **Story beat:** Before Orderly commits to Sauce Labs, the engineer reads the house rules and the trial terms.

#### 44.4 BrowserStack, Sauce Labs, Playwright Workspaces or self-hosted
- **Type:** concept · **Length:** 6 min
- **Goal:** Compare four ways to get more browsers and pick one for a given team.
- **Why:** There is no best grid, only a fit. The honest comparison is on model, version lag, what you can debug, and price, using only what we verified.
- **Real example:** For Orderly: BrowserStack connects remote browsers through an SDK and was one version behind. Sauce runs the project in its own machine and was three behind. Playwright Workspaces in Azure replaced Microsoft Playwright Testing, retired on 2026-03-08; it offers managed cloud browsers, needs an Azure subscription, and has a 30-day, 100-minute trial. Self-hosted means the Playwright image with `run-server` on your own machines: same version always, and you run it.
- **Analogy:** Taxi, shuttle bus, lease car or your own car: the same trip, different bills and different freedom.
- **Demo:** none
- **Interview questions:** 1) Compare two cloud grids you know. 2) When would you self-host browsers? 3) What happened to Microsoft Playwright Testing?
- **Sketchboard:** 1) Four vehicles in a row with a small price tag and a steering wheel icon showing who drives. 2) A table of four rows and four columns with ticks and crosses, labels in plain words.
- **3D scene (Three.js):** Four platforms on a turntable labelled "BrowserStack", "Sauce Labs", "Playwright Workspaces" and "self-hosted", each holding plain cards for "cost", "control" and "speed".
- **Docs:** https://www.browserstack.com/docs/automate/playwright/overview · https://docs.saucelabs.com/web-apps/automated-testing/playwright/ · https://learn.microsoft.com/en-us/azure/app-testing/playwright-workspaces/overview-what-is-microsoft-playwright-workspaces · https://playwright.dev/docs/docker
- **VERIFY:** Playwright Workspaces was read from docs only, not run: either run a short trial session or say "not run in this course". Its supported Playwright versions are not in the research file.
- **Real on screen:** https://www.browserstack.com/docs/automate/playwright/overview, https://docs.saucelabs.com/web-apps/automated-testing/playwright/, https://learn.microsoft.com/en-us/azure/app-testing/playwright-workspaces/overview-what-is-microsoft-playwright-workspaces shown as docs only and not run, and https://playwright.dev/docs/docker at the remote connection part, with the BrowserStack and Sauce run clips from this part.
- **Story beat:** Management asks for one grid recommendation, and the engineer compares four routes using Orderly's own runs.

#### 44.5 Interview corner: Sauce Labs and choosing a grid
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain the Sauce model and defend a grid choice.
- **Why:** A comparison answer shows judgement; a single-vendor answer shows a tutorial.
- **Real example:** Answers use the Orderly runs on both vendors.
- **Analogy:** Mailing the recipe box, and the four vehicles.
- **Demo:** none
- **Interview questions:** 1) How does `saucectl` run Playwright tests? 2) Why do you need Sauce Connect? 3) What are Sauce's documented Playwright limits? 4) How do BrowserStack and Sauce differ in model? 5) When is self-hosting the better choice? 6) How do you handle a grid that lags behind Playwright releases?
- **Sketchboard:** 1) The parcel and the cable drawing with question marks. 2) The four vehicles.
- **Docs:** https://docs.saucelabs.com/web-apps/automated-testing/playwright/ · https://www.browserstack.com/docs/automate/playwright/overview
- **Real on screen:** Five to ten second clips, one per card: `saucectl run` and its result page, the tunnel config, https://docs.saucelabs.com/web-apps/automated-testing/playwright/limitations/, and the BrowserStack dashboard, recorded inside the trials, accounts blurred.
- **Story beat:** An interviewer asks the engineer to defend Orderly's grid choice, and the comparison is the answer.

### Section 45: Jira and TestRail  (8 lectures, about 48 min)
The learner connects the Orderly suite to issue tracking and test management: links in the tests, bugs filed by a reporter, and results uploaded to Xray or Zephyr and TestRail. By the end they can keep those tools in sync without the tests depending on them, and know which parts cost money.

#### 45.1 Linking tests to issues with annotations and tags
- **Type:** demo · **Length:** 6 min
- **Goal:** Record on each test which requirement or bug it relates to, using Playwright's own features.
- **Why:** There is no first-party Playwright-to-Jira reporter, and you do not need one to start. An `issue` annotation and a tag cost nothing, need no plugin and show in the HTML report. Everything later in this section reads these same annotations. Needs a Jira site (the Free plan allows up to 10 users).
- **Real example:** The Orderly "create order" test gets a `@smoke` tag and an `issue` annotation with the Jira issue link. A second test adds an annotation at runtime with `test.info()`. We filter with `--grep`.
- **Analogy:** A luggage tag: it does not change the suitcase, it says where it belongs.
- **Demo:** Browser: the HTML report showing the annotation as a link; the Jira issue · IDE: the test's details object · Run: `--grep @smoke`.
- **Interview questions:** 1) How do you trace a test to a requirement? 2) What is the difference between a tag and an annotation? 3) Which annotations does the HTML report hide?
- **Sketchboard:** 1) A suitcase with a tag reading a destination. 2) A line connecting a test card to a ticket card.
- **Docs:** https://playwright.dev/docs/test-annotations
- **Real on screen:** https://playwright.dev/docs/test-annotations at the annotations part, the test's details in the IDE, the HTML report showing the issue annotation as a link, the Jira issue it opens on a Jira Free site with the account blurred, and `--grep @smoke` in the terminal.
- **Story beat:** Management wants every Orderly test linked to its ticket, and Playwright's own annotations are the first step.

#### 45.2 A reporter that files and updates Jira bugs through REST
- **Type:** demo · **Length:** 7 min
- **Goal:** Create one Jira bug for a new failure and update it on repeats, from a custom reporter.
- **Why:** The naive version files a bug for every failure on every run and floods the project. Ours dedupes by a label built from the test's id, only runs on the main branch, and comments on the existing issue instead. Jira's v3 API wants descriptions in Atlassian Document Format, not Markdown.
- **Real example:** The Orderly reporter collects failures in `onTestEnd` and, in `onEnd`, searches for the label, then creates or comments. Auth is email plus API token from secrets. The bug holds the error, the test's `issue` annotation and the report link.
- **Analogy:** A front desk that opens one ticket per broken lift and adds notes to it, not a new ticket per complaint.
- **Demo:** Browser: the Jira bug created, then the same bug with a new comment after a second run · IDE: the reporter's two methods and the request body · Run: two failing CI runs.
- **Interview questions:** 1) How would you file bugs automatically from test failures? 2) How do you stop duplicates? 3) Should automation file bugs at all? What are the risks?
- **Sketchboard:** 1) A desk clerk adding a note to one ticket while a queue of people report the same lift. 2) A pile of identical tickets crossed out.
- **Docs:** https://playwright.dev/docs/api/class-reporter · https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/ · https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/
- **VERIFY:** The create-issue body shape, the search call and the comment call were not read from the v3 reference: check each against the docs and a real Jira Free site. Confirm API tokens work on Jira Free.
- **Real on screen:** https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/, the reporter's two methods in the IDE, two real failing CI runs, and the Jira bug created by the first and commented on by the second, site blurred. Request shapes appear only after checking them against Jira's v3 reference.
- **Story beat:** Product owners want failures filed in Jira automatically, without a flood of duplicate bugs.

#### 45.3 Xray or Zephyr: importing results from JUnit
- **Type:** demo · **Length:** 7 min
- **Goal:** Upload a run's results into a Jira test-management app so test executions appear there.
- **Why:** These apps want results mapped to their test issues. Both accept JUnit XML over REST. Playwright's built-in `junit` reporter no longer documents embedding annotations as properties, so for Xray we use the reporter package maintained by Xray staff. Xray and Zephyr are paid Marketplace apps with trials only.
- **Real example:** Orderly tests carry a `test_key` annotation. The Xray reporter writes the XML; a CI step authenticates with the Xray client id and secret and posts the file to the JUnit import endpoint with `projectKey`. For Zephyr we show the equivalent single upload call.
- **Analogy:** Handing in an exam sheet with your candidate number on it, so the office can file the mark under the right name.
- **Demo:** Browser: the test execution in Jira after import · IDE: the reporter options, the annotation, the upload step · Run: the CI run and the import response.
- **Interview questions:** 1) How do automated results get into Xray or Zephyr? 2) How does the tool know which test case a result belongs to? 3) Why is JUnit the common exchange format?
- **Sketchboard:** 1) An exam sheet with a candidate number going into a filing cabinet. 2) One form entering two different office doors.
- **Docs:** https://docs.getxray.app/display/XRAYCLOUD/Testing+web+applications+using+Playwright · https://docs.getxray.app/display/XRAYCLOUD/Import+Execution+Results+-+REST+v2 · https://github.com/Xray-App/playwright-junit-reporter · https://support.smartbear.com/zephyr/docs/en/rest-api/api-access-tokens-management.html
- **VERIFY:** Paid apps, trial needed (Xray's trial length and price are unverified). Xray Cloud uses its own API keys, not the Jira token. The Zephyr upload hostname and `autoCreateTestCases` are unverified after the product rename: demo Zephyr only if a real upload works; otherwise show Xray and describe Zephyr.
- **Real on screen:** https://docs.getxray.app/display/XRAYCLOUD/Import+Execution+Results+-+REST+v2 at the JUnit import part, the reporter options and upload step in the IDE, the real CI run with the import response, and the test execution in Jira, recorded inside the trial, site blurred. A Zephyr upload is shown only if it works.
- **Story beat:** Orderly's QA lead tracks test cases in Xray, and the automated results must land there too.

#### 45.4 TestRail with `trcli`
- **Type:** demo · **Length:** 6 min
- **Goal:** Upload a Playwright run to TestRail with the official command-line tool.
- **Why:** The official path is not an npm reporter. It is `trcli`, a Python tool that reads the JUnit file after the run. That keeps TestRail out of the test process: if TestRail is down, the tests still pass or fail on their own. TestRail has no free plan; it has a 30-day trial.
- **Real example:** Orderly writes `test-results/junit.xml`. A CI step sets up Python, installs `trcli` and runs `parse_junit` with a run title, using secrets for user and key, with `if: always()`. A new run with results appears in TestRail.
- **Analogy:** The match is played first; afterwards the score sheet is posted to the league office.
- **Demo:** Browser: the TestRail run and its results · IDE: the reporter line and the workflow step · Run: the upload step's output.
- **Interview questions:** 1) How do you send Playwright results to TestRail? 2) Why upload after the run instead of from inside the tests? 3) Why must the upload step run even when tests fail?
- **Sketchboard:** 1) A referee posting a score sheet into a mailbox after the match. 2) Two separate boxes, "run tests" then "send results", with a one-way arrow.
- **Docs:** https://github.com/gurock/trcli · https://pypi.org/project/trcli/
- **VERIFY:** Paid after a 30-day trial: record both TestRail lectures in one window. Confirm the global flag spellings with `trcli --help`. TestRail's own Playwright article could not be read (403). The API must be enabled in TestRail's site settings.
- **Real on screen:** https://github.com/gurock/trcli at the README's parse_junit part, the junit reporter line and workflow step in the IDE, the real upload step output on the Actions run page, and the new run in TestRail, recorded inside the trial, account blurred.
- **Story beat:** A client asks Orderly for results in TestRail, and the upload must never touch the tests themselves.

#### 45.5 Mapping tests to TestRail case IDs
- **Type:** demo · **Length:** 6 min
- **Goal:** Make each result land on the right TestRail case, and avoid duplicates.
- **Why:** Without a mapping, `trcli` either cannot match or creates new cases every time. `--case-matcher` has three modes. The simple one is `name`: put the case ID in the test title. The auto-create flag can create duplicates, so with fixed IDs the README recommends the never-create flag.
- **Real example:** Orderly tests titled with their case ID in square brackets. We upload with `--case-matcher name`. Then the hard case: retries and two projects put the same ID in the XML several times, and we decide which result wins, helped by `includeProjectInTestName`.
- **Analogy:** A parcel needs the house number, not just the street.
- **Demo:** Browser: the TestRail cases before and after, including a duplicate made on purpose · IDE: titled tests and the upload flags · Run: two uploads, one wrong, one right.
- **Interview questions:** 1) How do automated tests map to TestRail cases? 2) What goes wrong with auto-creating cases? 3) One case, three browsers, two retries: what do you report?
- **Sketchboard:** 1) A parcel with a house number arriving at the right door; one without, at the wrong door. 2) Three results pointing at one case box, one arrow highlighted.
- **Docs:** https://github.com/gurock/trcli · https://playwright.dev/docs/test-reporters
- **VERIFY:** Paid after trial. The `property` mode with a `test_id` annotation through the Xray JUnit reporter is a course build and unverified end to end: test before mentioning it as working.
- **Real on screen:** https://github.com/gurock/trcli at the case matcher part, the titled tests and upload flags in the IDE, two uploads in the terminal, and TestRail's cases before and after, including the duplicate made on purpose, recorded inside the trial, account blurred.
- **Story beat:** The first TestRail upload created duplicate cases, and mapping by case ID fixes it.

#### 45.6 Keeping test management in sync without depending on it
- **Type:** concept · **Length:** 5 min
- **Goal:** Design the integration so the test suite never fails because a management tool did.
- **Why:** Teams let tests call Jira or TestRail from hooks. Then a vendor outage or an expired token turns the build red and nobody trusts it. The rule: tests carry only light metadata; uploads happen after the run, from files, in steps that may fail without failing the tests.
- **Real example:** Orderly's layout: annotations and IDs in the tests; `junit` and `blob` files as the hand-off; reporters and upload steps at the edge, guarded by "secret present" and "main branch". A weekly check lists tests with no case ID and cases with no test.
- **Analogy:** The cashier keeps selling when the accountant's office is closed; the receipts go over later.
- **Demo:** none
- **Interview questions:** 1) Should a test fail if the test-management upload fails? 2) Where should integration code live in a framework? 3) How do you find tests and cases that drifted apart?
- **Sketchboard:** 1) A shop counter still serving while a door marked "accounts" is closed, a tray of receipts waiting. 2) Three rings: "tests" in the middle, "files" around it, "tools" on the outside.
- **Docs:** https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/test-annotations
- **Real on screen:** https://playwright.dev/docs/test-reporters, the junit and blob files from a real Orderly run in the IDE, and a real Actions run where the upload step fails while the test job stays green, with the guard conditions visible in the workflow file.
- **Story beat:** When a test-management tool goes down, Orderly's builds must stay trustworthy and green for the right reasons.

#### 45.7 What needs a paid plan
- **Type:** concept · **Length:** 5 min
- **Goal:** Know the cost of each integration in this section before proposing it.
- **Why:** A demo on a trial looks free. Then the trial ends, or the Marketplace app bills for every Jira user. Saying the price in the same breath as the feature is part of the job.
- **Real example:** For Orderly: annotations, tags and the REST reporter need only Jira, and Jira Free allows up to 10 users. Xray and Zephyr are paid apps with trials; they bill per Jira user, so a 10-user free site still needs a paid app tier. TestRail has no free plan: 30-day trial, then from 22 dollars per user per month on annual billing, up to 78 for Enterprise. There is also a TestRail MCP in open beta and an Atlassian MCP server; they belong to the agents part.
- **Analogy:** The printer was cheap; ask about the ink before you buy it.
- **Demo:** none
- **Interview questions:** 1) Which test-management integrations can you do for free? 2) How are Jira Marketplace apps billed? 3) How would you argue for or against buying TestRail?
- **Sketchboard:** 1) A cheap printer beside a shelf of expensive ink boxes. 2) A row of four doors with a coin slot on three of them.
- **Docs:** https://support.atlassian.com/jira-cloud-administration/docs/explore-jira-cloud-plans/ · https://www.testrail.com/pricing/ · https://www.testrail.com/mcp/
- **VERIFY:** All prices on recording day. Xray and Zephyr prices were not confirmed (sources disagree or the page failed). TestRail Professional shows 38 dollars on the plan and 39 in the FAQ.
- **Real on screen:** https://support.atlassian.com/jira-cloud-administration/docs/explore-jira-cloud-plans/ at the Free plan, https://www.testrail.com/pricing/ and https://www.testrail.com/mcp/, each captured on recording day. Xray and Zephyr prices are not shown, because they are unverified.
- **Story beat:** Before management approves the ticket integrations, the engineer lists what each one costs after the trial.

#### 45.8 Interview corner: Jira and TestRail
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain traceability and test-management integration clearly.
- **Why:** Enterprise teams ask this in almost every interview, because their process runs on these tools.
- **Real example:** Answers use the Orderly annotations, the bug reporter and the two upload paths.
- **Analogy:** Luggage tags, and the score sheet posted after the match.
- **Demo:** none
- **Interview questions:** 1) How do you link automated tests to Jira issues? 2) How would you file bugs from failures without flooding Jira? 3) How do results reach Xray, Zephyr or TestRail? 4) How do you map tests to case IDs? 5) What happens to your build when TestRail is down? 6) Which of these integrations cost money?
- **Sketchboard:** 1) A test card, a ticket card and a case card connected by three lines with question marks. 2) The shop counter with the closed accounts door.
- **Docs:** https://playwright.dev/docs/test-annotations · https://github.com/gurock/trcli
- **Real on screen:** Five to ten second clips, one per card: the annotation link in the HTML report, the deduplicated Jira bug, the Xray execution, the trcli upload, the green build during a failed upload, and https://www.testrail.com/pricing/.
- **Story beat:** In an interview, the engineer explains how Orderly's tests, tickets and cases stay linked.
