# Role play, section 44: Defend your cloud grid choice in a senior QA interview

**Meeting:** Senior automation engineer interview: cloud grids (10 minutes)

## Your role

Candidate for a senior test automation role who ran Orderly's Playwright tests on BrowserStack and Sauce Labs.

## The other person

**Helen Brandt**, Head of quality engineering, interviewing for a senior automation role. Calm, precise, has run grids for years and has been burned by vendor lock-in and version lag. She is not impressed by tool names; she wants to hear how the thing works, what broke, and how you decided.

Opening line: "Your CV says you ran Playwright on both BrowserStack and Sauce Labs. If I asked you to pick one for us tomorrow, or none, how would you decide?"

## Scenario

You are in the second-round interview. You ran Orderly's Playwright tests on BrowserStack (SDK) and on Sauce Labs (saucectl and Sauce Connect), and looked at self-hosting with run-server. Helen probes how each model works, what went wrong in your runs, the documented limits and how you would choose.

## Your goals

- Explain the saucectl model: the tests are uploaded and run inside Sauce's VM (Lecture 44.1)
- Explain why Sauce Connect and a hosts-file name were needed to reach Orderly (Lecture 44.2)
- Tell the testMatch story from the first failed Sauce run (Lecture 44.1)
- Name Sauce's documented limits and the version lag (Lecture 44.3)
- Compare BrowserStack, Sauce, Playwright Workspaces and self-hosting, and say when self-hosting wins (Lecture 44.4)

## What a strong answer contains

- Contrasts the two models correctly: saucectl uploads rootDir and runs the tests inside Sauce; the BrowserStack SDK wraps the local test command (Lectures 43.2, 44.1)
- Explains that localhost in Sauce's VM is the VM, that Sauce Connect 5 denies localhost by default, and that orderly.test from the runner's hosts file goes through the tunnel (Lecture 44.2)
- Gives the real error (`Invalid regular expression ... Nothing to repeat`) and the fix: testMatch is a regular expression for Sauce's runner, not a glob (Lecture 44.1)
- Lists the limits: no launchOptions in projects, the HTML reporter does not work as expected, non-ASCII titles rejected; Sauce pinned at 1.63.0 against 1.66.0 (Lecture 44.3)
- Explains that run-server gives your own browser build with no lag, and that Workspaces needs an Azure subscription and was not run (Lecture 44.4)

## Objections you will hear (one at a time)

1. Isn't Sauce just another remote browser, like any grid?
2. Why couldn't the tests in Sauce simply open localhost:4100?
3. Tell me about something that broke. Not the happy path.
4. We upgrade Playwright every month. What happens on these grids?
5. Why not run our own grid and skip vendors entirely?

## Udemy Practice Role Play fields

**Skills** (445 characters)

Explain and defend a cloud grid choice for Playwright. Points: saucectl uploads rootDir and runs the tests inside Sauce's VM, while the BrowserStack SDK wraps the local command; localhost in Sauce's VM is the VM, so Sauce Connect plus a hosts-file name reaches the app; Sauce's runner reads testMatch as a regex; documented limits (no launchOptions, HTML reporter, ASCII titles); vendors lag Playwright versions, self-hosted run-server does not.

**Scenario** (377 characters)

You are a candidate in a second-round interview for a senior test automation role. In your last project you ran the Orderly app's Playwright tests on BrowserStack (SDK and browserstack.yml) and Sauce Labs (saucectl, Sauce Connect) and tried a self-hosted run-server. The head of quality engineering asks how each works, what broke, and how you would choose a grid for her team.

**Additional context** (417 characters)

Play Helen, head of quality engineering. Calm, precise, burned before by vendor lock-in and version lag. Not impressed by tool names. Ask one at a time: 1) Isn't Sauce just another remote browser? 2) Why couldn't the tests just open localhost:4100? 3) Tell me what broke, not the happy path. 4) We upgrade Playwright monthly, what happens on grids? 5) Why not run our own grid? Reward specifics and honest trade-offs.
