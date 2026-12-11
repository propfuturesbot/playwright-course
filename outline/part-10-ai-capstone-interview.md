## Part 10: AI for framework and test code

### Section 46: AI basics for test engineers  (4 lectures, about 22 min)
The learner gets a plain-words picture of what a coding agent is, what it reads and what it can touch. By the end they can say where an agent helps in testing, where it harms, and which risks they must guard against.

#### 46.1 What an LLM and a coding agent are, in plain words
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain in two sentences what a language model is and what a coding agent adds on top of it.
- **Why:** The rest of this part only makes sense if the learner knows the agent is a text predictor with tools, not a colleague who knows the project. The tempting view, "it understands my app", leads to unread merges.
- **Real example:** The same request, "add a test for the Orderly customers table", given to a chat window and to a coding agent that can read the repo and run the tests.
- **Analogy:** A very well-read new hire on day one: knows a lot in general, knows nothing about your project until you show it.
- **Demo:** none
- **Interview questions:** 1) What is the difference between a chat model and a coding agent? 2) Why can an agent write code that looks right and is wrong? 3) What does an agent need before it can write a useful test?
- **Sketchboard:** 1) A new hire at a desk with an empty notebook, a thick general book behind them, and a closed door marked "your project". 2) A loop of three boxes with arrows: read, act, check.
- **Docs:** https://playwright.dev/docs/getting-started-cli , https://code.claude.com/docs/en/memory
- **VERIFY:** The research files hold no definitions of an LLM or an agent. Take the wording from the agent vendors' own docs before scripting.
- **Real on screen:** A real session side by side: the request in a chat window, then a coding agent in Claude Code reading the Orderly repo and running the tests with its tool calls visible, plus https://code.claude.com/docs/en/memory and https://playwright.dev/docs/getting-started-cli.
- **Story beat:** Orderly's team gets its first AI teammate, and on day one it knows nothing about the project.

#### 46.2 Context, rule files, tools and MCP in one picture
- **Type:** concept · **Length:** 6 min
- **Goal:** Draw the picture: the model, its context, the rule files loaded into that context, and the tools (including MCP servers) it can call.
- **Why:** Every later lecture is one corner of this picture. Without it, learners install five things and cannot say which one does what. The research notes that MCP tool schemas and snapshots sit in the context and cost tokens, which is why what we load matters.
- **Real example:** One Orderly session: the agent reads the project handbook, calls a browser tool to open the customers page, and reads the page back as text.
- **Analogy:** A desk with limited space: whatever is on the desk is all the worker can see, so you choose what goes on it.
- **Demo:** none
- **Interview questions:** 1) What is "context" and why is it limited? 2) What is an MCP server, in one sentence? 3) Why do rule files matter more than a long prompt?
- **Sketchboard:** 1) A small desk holding three things: a handbook, the current task note, a toolbox; a big shelf behind it out of reach. 2) Boxes and arrows: agent in the middle, arrows to "browser", "tickets", "repository".
- **3D scene (Three.js):** An agent block at the centre: cards labelled "context" feed in, a book labelled "rules" sits beside it, and arms labelled "tools" reach out through a socket labelled "MCP".
- **Docs:** https://playwright.dev/mcp/introduction , https://code.claude.com/docs/en/memory , https://agents.md/
- **Real on screen:** A real Claude Code session on Orderly: the handbook loaded, a Playwright MCP call opening /customers and the snapshot text coming back, then https://playwright.dev/mcp/introduction at its overview and https://agents.md/ at its opening.
- **Story beat:** Before the AI teammate touches code, the team draws what sits on its desk and which tools it can reach.

#### 46.3 What AI is good and bad at in testing, and the risks
- **Type:** concept · **Length:** 6 min
- **Goal:** Name three testing jobs to hand to an agent, three to keep, and the three risks: invented or outdated APIs, false confidence, leaked secrets.
- **Why:** Reviewers of other courses complain about removed APIs such as `page.$` and `page.type()` still being taught; an agent repeats the same old advice. We set the guard rails before the tools, not after an incident.
- **Real example:** An agent-written Orderly test that uses `page.waitForTimeout` and passes: green, and wrong by our rules.
- **Analogy:** A fast junior who never says "I do not know": useful, as long as someone checks the work.
- **Demo:** none
- **Interview questions:** 1) Give one testing task you would give an agent and one you would not, with reasons. 2) Why is a passing agent-written test not proof it tests anything? 3) How do you keep secrets out of an agent session?
- **Sketchboard:** 1) Two baskets labelled "hand over" and "keep", with task cards being sorted. 2) Three warning signs on a road: "made-up method", "green but empty", "password in the open".
- **Docs:** https://playwright.dev/mcp/configuration/options (`--secrets`: "A convenience, not a security boundary"), research/01 section 7.0 item 10, research/02 reviewer quotes
- **Real on screen:** A real agent session that writes an Orderly test with page.waitForTimeout and passes, then https://playwright.dev/mcp/configuration/options at the secrets option note, and https://playwright.dev/docs/api/class-page at the deprecated waitForTimeout entry.
- **Story beat:** The AI teammate's first test passes and breaks a team rule, so the team decides what to hand over and what to keep.

#### 46.4 Interview corner: AI basics for test engineers
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer the common opening questions about AI in testing in plain words.
- **Why:** Interviewers now ask about AI in almost every automation interview; a calm, honest answer beats tool name-dropping.
- **Real example:** The Orderly agent session from 46.2, retold as answers.
- **Analogy:** Flash cards before an exam: same ideas, asked the way an interviewer asks them.
- **Demo:** none
- **Interview questions:** 1) What is a coding agent and how is it different from autocomplete? 2) What is MCP and why do test engineers care? 3) What are the main risks of AI-written tests and how do you reduce each?
- **Sketchboard:** 1) Question cards on a table, each paired by an arrow with a small picture from this section (desk, baskets, warning signs).
- **Docs:** https://playwright.dev/mcp/introduction , https://playwright.dev/docs/getting-started-cli
- **Real on screen:** Five to ten second clips, one per card: the chat versus agent session, the MCP snapshot text from 46.2, the waitForTimeout test, and https://playwright.dev/mcp/introduction.
- **Story beat:** Asked in an interview about AI in testing, the engineer answers honestly with Orderly's first agent sessions.

### Section 47: Playwright MCP  (8 lectures, about 46 min)
The learner installs Playwright MCP, understands how an agent reads a page through accessibility snapshots, and knows the tool groups, profile modes and security limits. By the end an agent has explored Orderly and produced a scenario list a person can prune.

#### 47.1 What Playwright MCP is
- **Type:** concept · **Length:** 5 min
- **Goal:** Say what `@playwright/mcp` is and describe the four-step cycle: navigate, snapshot, interact, re-snapshot.
- **Why:** It lets an agent drive a real browser through structured accessibility snapshots, with "no vision models required". The tempting alternative, screenshots and pixel coordinates, costs image tokens and gives approximate positions.
- **Real example:** An agent opening the Orderly login page and reading it back as a tree of roles and names.
- **Analogy:** A blind-accessible menu read aloud with numbered items: you order by number, not by pointing at a photo.
- **Demo:** none
- **Interview questions:** 1) What does Playwright MCP give an agent? 2) Why snapshots and not screenshots? 3) Is Playwright MCP a security boundary?
- **Sketchboard:** 1) A circle of four arrows: go to page, read page, act, read again. 2) A waiter reading a numbered menu to a customer who answers with a number.
- **3D scene (Three.js):** An agent block plugs through a socket labelled "MCP" into a Playwright box that drives a browser block, and plain requests and results flow back and forth.
- **Docs:** https://playwright.dev/mcp/introduction , https://playwright.dev/docs/getting-started-mcp , https://github.com/microsoft/playwright-mcp
- **Real on screen:** https://playwright.dev/mcp/introduction at the snapshot cycle, then a real agent session opening Orderly /login with the snapshot tree of roles and names, beside the full accessibility tree for the same page in Chrome DevTools.
- **Story beat:** The AI teammate needs to see Orderly, and it reads the page as a tree, not as a picture.

#### 47.2 Installing Playwright MCP in VS Code and Claude Code
- **Type:** demo · **Length:** 6 min
- **Goal:** Add the server in VS Code and in Claude Code and confirm the agent can call it.
- **Why:** Each client keeps its MCP settings in a different place; the research shows VS Code changed its file and key. We use the documented commands and pin the version, because `@playwright/mcp` is still 0.0.x and flags change.
- **Real example:** One prompt after install: "open Orderly and tell me the page title".
- **Analogy:** Plugging a new tool into a workshop wall: same tool, different socket per workshop.
- **Demo:** Browser: the headed browser the server opens on Orderly's login page · IDE: the standard config, `code --add-mcp ...` and `claude mcp add playwright npx @playwright/mcp@latest`, with the project MCP file from the repo · Run: the agent's first `browser_navigate` call and reply
- **Interview questions:** 1) How do you add Playwright MCP to your agent? 2) What Node.js version does it need? 3) Why pin the server version?
- **Sketchboard:** 1) One tool with two different plugs, each going into a differently shaped wall socket.
- **Docs:** https://playwright.dev/mcp/installation , https://playwright.dev/mcp/clients/vscode , https://playwright.dev/mcp/clients/claude-code , https://code.visualstudio.com/docs/copilot/customization/mcp-servers
- **VERIFY:** narration is adjusted to the real session. Confirm which VS Code file the command writes today (`.mcp.json` with `mcpServers` vs legacy `.vscode/mcp.json` with `servers`). `npx playwright mcp` is in the 1.62 release notes only; show it only if it runs.
- **Real on screen:** https://playwright.dev/mcp/clients/vscode and https://playwright.dev/mcp/clients/claude-code, the commands and the project MCP file in the IDE, the headed browser on Orderly /login, and the agent's first browser_navigate call and reply. The VS Code file shown is the one the command really wrote.
- **Story beat:** The team installs the AI teammate's browser tool in two editors, the same tool in two different sockets.

#### 47.3 Accessibility snapshots and refs, and when vision mode is needed
- **Type:** demo · **Length:** 6 min
- **Goal:** Read a snapshot, explain a ref such as `e5` or `f1e12`, and say when `--caps=vision` is worth it.
- **Why:** Refs are how the agent points at an element; they are valid only until the page changes. Vision mode is recommended only for canvas, maps, charts and widgets without ARIA; for most apps the docs call snapshots "more reliable and token-efficient".
- **Real example:** The Orderly customers table as a snapshot, then the canvas chart in the visual gallery, where the snapshot says little.
- **Analogy:** Cloakroom tickets: the number finds your coat tonight, and is worthless tomorrow.
- **Demo:** Browser: customers table, then the canvas chart · IDE: the snapshot text beside the page, a `browser_find` result, the stale-ref error · Run: the agent session with snapshot mode, then one with `--caps=vision`
- **Interview questions:** 1) What is a ref and how long is it valid? 2) Can a ref go into a test file? Why not? 3) When would you turn on vision mode?
- **Sketchboard:** 1) A cloakroom with numbered tickets on coats; one ticket crossed out after the coats are moved. 2) Two paths: "read the list" (short, cheap) and "look at the photo" (long, costly).
- **3D scene (Three.js):** A page dissolves into a tree of nodes, each tagged with a small number badge labelled "ref". The agent points at one badge and the matching button glows.
- **Docs:** https://playwright.dev/mcp/snapshots , https://playwright.dev/mcp/vision-mode
- **VERIFY:** narration is adjusted to the real session. The MCP page says every node gets a ref; the CLI page says only interactive ones. Show what the pinned version does.
- **Real on screen:** https://playwright.dev/mcp/snapshots at the refs part and https://playwright.dev/mcp/vision-mode, the snapshot text beside Orderly /customers, a browser_find result, the stale-ref error, and the real session on the canvas chart with vision on.
- **Story beat:** The AI teammate points at Orderly's buttons by ticket number, and the tickets expire when the page changes.

#### 47.4 The tool groups and `--caps`
- **Type:** demo · **Length:** 6 min
- **Goal:** List the core tools that are always on and switch on an extra group with `--caps`.
- **Why:** Only core tools are enabled by default. The docs give the reason: fewer tools means a smaller schema, lower token cost and fewer wrong tool calls. Turning everything on "to be safe" is the tempting mistake.
- **Real example:** Mocking Orderly's exchange-rate widget from an agent session needs `--caps=network`; saving the login needs `--caps=storage`.
- **Analogy:** A toolbox with a top tray always open and locked drawers you open only for the job at hand.
- **Demo:** Browser: Orderly dashboard with the exchange-rate widget · IDE: the server config with `--caps=network,storage`, and the list of groups: core, `network`, `storage`, `testing`, `vision`, `pdf`, `devtools`, `config` · Run: the agent calling `browser_route`, then `browser_network_requests`
- **Interview questions:** 1) Which tool groups are on by default? 2) Why not enable every capability? 3) Which group has `browser_verify_text_visible` and `browser_generate_locator`?
- **Sketchboard:** 1) A toolbox: open top tray labelled "always", seven drawers with small locks and plain labels.
- **3D scene (Three.js):** A cabinet of tool drawers labelled "core", "tabs", "network" and more slide open or stay locked as switches on a board labelled "capabilities" flip.
- **Docs:** https://playwright.dev/mcp/capabilities , https://playwright.dev/mcp/tools/network-mocking , https://playwright.dev/mcp/tools/assertions
- **VERIFY:** narration is adjusted to the real session. The README option row lists only three `--caps` values while the docs list seven; check against the pinned version's help output.
- **Real on screen:** https://playwright.dev/mcp/capabilities at the tool groups list and https://playwright.dev/mcp/tools/network-mocking, the server config in the IDE, and the real session calling browser_route on Orderly's exchange-rate widget, then browser_network_requests. Groups shown match the pinned version's help.
- **Story beat:** The AI teammate must mock Orderly's rates widget, so the team opens one drawer of tools, not all of them.

#### 47.5 Profiles: persistent, `--isolated`, storage state, extension
- **Type:** demo · **Length:** 6 min
- **Goal:** Choose the right profile mode for a task and start an agent session already signed in.
- **Why:** The default profile is persistent and can be used by one browser at a time, so two parallel agents fail to start. `--isolated` with `--storage-state` gives a clean, repeatable, signed-in start; `--extension` is for SSO or 2FA logins you cannot script.
- **Real example:** Two agents exploring Orderly as admin and as viewer at once, each `--isolated` with its own storage state file.
- **Analogy:** A shared office locker (persistent), a paper cup you throw away (isolated), and borrowing a colleague's already unlocked desk (extension).
- **Demo:** Browser: two agent browsers on Orderly, one per role · IDE: configs with `--isolated` and `--storage-state`, and one with `--extension` · Run: both sessions working; then the start-up failure when two share the persistent profile
- **Interview questions:** 1) What are the three profile modes? 2) Why does a second agent fail on the default profile? 3) What is lost when an `--isolated` headless browser is closed for being idle?
- **Sketchboard:** 1) Three objects side by side: a locker with a name tag, a paper cup, an unlocked desk with a "borrowed" tag.
- **3D scene (Three.js):** Four glass rooms labelled "persistent", "isolated", "saved state" and "extension". Some keep their furniture between visits, others reset to empty.
- **Docs:** https://playwright.dev/mcp/configuration/user-profile , https://playwright.dev/mcp/configuration/browser-extension , https://playwright.dev/docs/getting-started-mcp
- **VERIFY:** narration is adjusted to the real session. Sources disagree on the profile directory name (`ms-playwright-mcp` vs `ms-playwright`); do not name the path unless checked on disk.
- **Real on screen:** https://playwright.dev/mcp/configuration/user-profile at the profile modes and https://playwright.dev/mcp/configuration/browser-extension, two agent browsers on Orderly as admin and viewer, the configs in the IDE, and the real start-up failure when two sessions share the persistent profile.
- **Story beat:** Two AI teammates explore Orderly at once, as admin and viewer, and their browsers must not collide.

#### 47.6 Security notes: `browser_run_code_unsafe` and what is not a boundary
- **Type:** concept · **Length:** 5 min
- **Goal:** List what Playwright MCP does not protect you from and set safe defaults for a team.
- **Why:** The README says "Playwright MCP is **not** a security boundary." `browser_run_code_unsafe` runs arbitrary code in the server process and the docs call it "RCE-equivalent". Origin lists, the file-access guardrail and `--secrets` are stated to be conveniences only. WebMCP tools come from the page and are untrusted input.
- **Real example:** An agent pointed at Orderly only, with allowed origins set, a secrets file for the password, and a rule that it never visits sites we do not own with a logged-in profile.
- **Analogy:** A "staff only" sign on a door with no lock: it guides honest people, it stops nobody.
- **Demo:** none
- **Interview questions:** 1) Why is `browser_run_code_unsafe` dangerous? 2) Does `--allowed-origins` make an agent safe? 3) What would you never let an agent's browser be logged in to?
- **Sketchboard:** 1) A door with a "staff only" sign and no lock, a person walking straight through. 2) A checklist drawn as four shields: own app only, test accounts, secrets file, a person watching.
- **3D scene (Three.js):** An agent arm reaches into a glass room, a tool labelled "unsafe tool" glows red, and the fence around the room flickers under a label reading "not a security boundary".
- **Docs:** https://playwright.dev/mcp/tools/code-execution , https://playwright.dev/mcp/configuration/options , https://github.com/microsoft/playwright-mcp (Security section)
- **Real on screen:** https://github.com/microsoft/playwright-mcp at its Security section, https://playwright.dev/mcp/tools/code-execution at the RCE warning, and https://playwright.dev/mcp/configuration/options at the origins and secrets options, then a real session config limited to Orderly.
- **Story beat:** Before the AI teammates get a signed-in browser, the team writes down what MCP does not protect.

#### 47.7 Exploring Orderly with an agent: from a walk to a scenario list
- **Type:** demo · **Length:** 7 min
- **Goal:** Have an agent walk one Orderly feature and write a scenario list with id, priority, type, steps and expected result, with no test code yet.
- **Why:** This worked in the owner's previous course: explore first, a person prunes, automation comes later. Jumping straight to "write tests for this page" gives tests nobody asked for.
- **Real example:** The order form: happy path, validation errors, cancelled dialog, doing it twice quickly, a viewer role that may not create orders.
- **Analogy:** A surveyor walks the land and draws the map before anyone pours concrete.
- **Demo:** Browser: the agent's headed session on the order form · IDE: the scenario file growing in the repo's scenario folder, and the format it follows · Run: the agent's closing report: count of scenarios, probable bugs, elements with no stable locator
- **Interview questions:** 1) Why separate exploring from writing tests? 2) What must a written scenario contain? 3) What does the person do with the agent's list?
- **Sketchboard:** 1) A surveyor with a clipboard walking a plot, a half-drawn map in hand. 2) A funnel: many scenario cards in, a person removing some, a short list out.
- **Docs:** https://playwright.dev/docs/getting-started-mcp ; mobilewright-course `docs/AI-WORKFLOW.md` and the `explore-app` skill
- **VERIFY:** narration is adjusted to the real session. The scenario file location and format must match the framework part of this course.
- **Real on screen:** A real headed agent session on Orderly /orders/new: the prompt, the tool calls, the scenario file growing in the IDE, and the agent's closing report, with https://playwright.dev/docs/getting-started-mcp shown briefly.
- **Story beat:** The AI teammate walks Orderly's order form and writes scenarios, and a person decides which ones matter.

#### 47.8 Interview corner: Playwright MCP
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer MCP questions precisely: snapshots, refs, capabilities, profiles, limits.
- **Why:** Many candidates say "I used MCP" and cannot explain how the agent sees the page. Precise answers stand out.
- **Real example:** The Orderly exploration from 47.7, retold as answers.
- **Analogy:** Explaining how a car works after driving it: the interviewer wants the engine, not the trip.
- **Demo:** none
- **Interview questions:** 1) How does an agent read and act on a page through Playwright MCP? 2) Snapshot mode versus vision mode: cost and when to use each? 3) How do you run two agents in parallel, signed in, without them clashing?
- **Sketchboard:** 1) Question cards linked by arrows to the section's pictures: numbered menu, cloakroom tickets, toolbox, door without a lock.
- **Docs:** https://playwright.dev/mcp/introduction , https://playwright.dev/mcp/snapshots , https://playwright.dev/mcp/configuration/user-profile
- **Real on screen:** Five to ten second clips, one per card: the snapshot tree, a ref going stale, vision mode on the canvas, the two isolated sessions, and the Security section at https://github.com/microsoft/playwright-mcp.
- **Story beat:** In an interview, the engineer explains exactly how Orderly's AI teammate sees and acts on a page.

### Section 48: Playwright CLI and skills  (6 lectures, about 33 min)
The learner sets up `playwright-cli` with its skills and uses it for what the docs recommend it for: coding agents working inside a codebase. By the end an agent has debugged a failing Orderly test from the command line and the learner can say when to use the CLI and when MCP.

#### 48.1 Why the docs point coding agents at `playwright-cli` and skills
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain the docs' positioning: CLI plus skills for coding agents in large codebases, MCP for specialised agentic loops and exploratory automation.
- **Why:** MCP puts tool schemas and snapshots into the context on every step. The CLI prints a short status and a link to a snapshot file, so the agent reads only what it needs. The MCP README itself says coding agents may benefit from CLI plus skills.
- **Real example:** The same Orderly task run both ways, with the session's token count compared later in 51.7.
- **Analogy:** Phoning a colleague who reads you the whole manual each time, versus a manual on the shelf you open at the page you need.
- **Demo:** none
- **Interview questions:** 1) Why do the Playwright docs steer coding agents to the CLI? 2) What is a skill in this setup? 3) Which is headed by default, MCP or the CLI?
- **Sketchboard:** 1) Left: a person buried under a long paper roll. Right: a person taking one page from a shelf. 2) Two labelled lanes: "exploring loops" and "working in the code".
- **Docs:** https://playwright.dev/docs/getting-started-cli , https://playwright.dev/agent-cli/introduction , https://github.com/microsoft/playwright-mcp
- **Real on screen:** https://playwright.dev/docs/getting-started-cli at its comparison with MCP, https://github.com/microsoft/playwright-mcp at the README note on CLI plus skills, and the same Orderly task run both ways in real sessions, their token counts kept for 51.7.
- **Story beat:** The AI teammate's sessions are getting expensive, and the docs point coding agents at a lighter tool.

#### 48.2 Installing the CLI and its skills
- **Type:** demo · **Length:** 5 min
- **Goal:** Install `playwright-cli`, initialise the workspace and install the skills where the agent finds them.
- **Why:** Without the skill the agent guesses commands. `playwright-cli install --skills` writes the skill into the project so the agent learns the command surface from a file, not from memory.
- **Real example:** Opening Orderly headed from the CLI and taking the first snapshot.
- **Analogy:** Buying a tool and stapling its instruction card to the workbench.
- **Demo:** Browser: Orderly opened with `open --headed` · IDE: `npm install -D @playwright/cli@latest`, `npx playwright cli --help`, `playwright-cli install`, `playwright-cli install --skills`, and the skill folder that appears · Run: the terminal output of install and of the first `snapshot`
- **Interview questions:** 1) What does `playwright-cli install` create? 2) Where do the skills land for Claude Code and for other agents (`--skills=agents`)? 3) How do you use the CLI without a global install?
- **Sketchboard:** 1) A workbench with a new tool and an instruction card pinned above it.
- **Docs:** https://playwright.dev/agent-cli/installation , https://playwright.dev/agent-cli/skills
- **VERIFY:** `npx playwright init-skills --loop=claude|agents` was seen only in the 1.66.0 `--help`; re-read docs for 1.66 before showing it. Pin the `@playwright/cli` version used on camera.
- **Real on screen:** https://playwright.dev/agent-cli/installation and https://playwright.dev/agent-cli/skills, the install commands and the new skill folder in the IDE, and the real terminal output of install and of the first snapshot with Orderly open headed.
- **Story beat:** The AI teammate gets its instruction card pinned above the bench, so it stops guessing commands.

#### 48.3 Sessions and snapshots
- **Type:** demo · **Length:** 6 min
- **Goal:** Run named sessions side by side, read snapshot files, and watch sessions in the dashboard.
- **Why:** The CLI profile is in memory by default, the opposite of MCP's default. Named sessions (`-s=<name>`) give each agent its own browser and storage. Knowing this avoids "why am I logged out" confusion.
- **Real example:** An admin session and a viewer session on Orderly's customers page; `state-save` after login and `state-load` next time.
- **Analogy:** Two separate phone lines: each call has its own conversation and neither hears the other.
- **Demo:** Browser: two Orderly sessions and the `playwright-cli show` dashboard · IDE: the snapshot file under the CLI's output folder, `snapshot --depth`, `find`, `-s=admin` and `-s=viewer` commands, `list` · Run: terminal replies with page status and the generated Playwright code section
- **Interview questions:** 1) What is the CLI's default profile and how do you make it persistent? 2) How do you keep two agent sessions apart? 3) What does each CLI command print back?
- **Sketchboard:** 1) Two telephones with separate wires going to two separate windows. 2) A control room wall of small blank screens, one person watching.
- **Docs:** https://playwright.dev/agent-cli/sessions , https://playwright.dev/agent-cli/snapshots
- **VERIFY:** narration is adjusted to the real session. Docs and README differ on what `--raw` keeps and on snapshot revisions; show only what the pinned version prints.
- **Real on screen:** https://playwright.dev/agent-cli/sessions at named sessions and https://playwright.dev/agent-cli/snapshots, two Orderly sessions as admin and viewer, the playwright-cli show dashboard, the snapshot file in the IDE, and the real terminal replies.
- **Story beat:** Two AI teammates work Orderly at once from the command line, each on its own line.

#### 48.4 Debugging a failing test with `--debug=cli` and `npx playwright trace`
- **Type:** demo · **Length:** 7 min
- **Goal:** Let an agent attach to a paused failing test, step through it, and read a trace from the terminal.
- **Why:** An agent cannot click around in the Inspector or the trace viewer. `--debug=cli` pauses the test and prints an attach line; `npx playwright trace` gives the trace as text. Guessing a fix from the error message alone is the tempting shortcut.
- **Real example:** A test that fails against Orderly's buggy build (`?build=buggy`): is it the app or the test?
- **Analogy:** A mechanic with the car on a lift and the engine running slowly, not a mechanic guessing from the driver's description.
- **Demo:** Browser: the paused page on the buggy build · IDE: the failing spec; commands `--debug=cli`, `playwright-cli attach`, `snapshot`, `console`, `requests`, `step-over`, `pause-at`, `resume` · Run: the real red run, the attach line, the agent's finding, then `npx playwright trace` output for the same failure
- **Interview questions:** 1) How can an agent debug a Playwright test without a UI? 2) What does the test print when started with `--debug=cli`? 3) What evidence do you want before accepting an agent's fix?
- **Sketchboard:** 1) A car on a lift, a mechanic underneath with a lamp. 2) A film strip of a test with one frame circled and an arrow "pause here".
- **Docs:** https://playwright.dev/agent-cli/commands/test-debugging , https://playwright.dev/docs/release-notes (1.59: `--debug=cli`, `npx playwright trace open|actions|action|snapshot|close`)
- **VERIFY:** narration is adjusted to the real session. The `npx playwright trace` subcommands are known from the 1.59 release notes only; check each on the installed version before scripting.
- **Real on screen:** A real agent session on the buggy build: the red run, the attach line from `--debug=cli`, the agent stepping through, its finding, and the `npx playwright trace` output limited to subcommands that run on the installed version, with https://playwright.dev/agent-cli/commands/test-debugging.
- **Story beat:** A test fails against Orderly's buggy build, and the AI teammate must say whether the app or the test is wrong.

#### 48.5 CLI or MCP: when to use each
- **Type:** concept · **Length:** 5 min
- **Goal:** Pick CLI or MCP for a given task using four facts: token cost, default headed or headless, default profile, capability gating.
- **Why:** Both can do the same browser work; picking by habit wastes money or hides the browser when you wanted to watch. The docs give a clear split, so we teach that, not a favourite.
- **Real example:** Open-ended exploring of a new Orderly page (MCP, headed, persistent) versus routine test writing inside the repo (CLI, headless, in memory, every command available).
- **Analogy:** A guided tour bus versus your own bicycle: the bus shows everything, the bicycle goes exactly where you need.
- **Demo:** none
- **Interview questions:** 1) Name two differences in defaults between Playwright MCP and `playwright-cli`. 2) Which has capability gating? 3) Which would you give a coding agent that writes tests all day, and why?
- **Sketchboard:** 1) A tour bus and a bicycle at a fork in the road, each road with a plain label. 2) A two-column card with four rows of ticks and crosses.
- **3D scene (Three.js):** Two paths run from an agent block to a browser: a wide pipe labelled "MCP" carrying big page pictures and a thin path labelled "CLI" carrying short notes, with a load meter on each.
- **Docs:** https://playwright.dev/docs/getting-started-cli , https://playwright.dev/mcp/introduction , research/01 section 7.1 Slice D
- **Real on screen:** https://playwright.dev/docs/getting-started-cli and https://playwright.dev/mcp/introduction at their stated defaults, then short clips of the same Orderly task in a headed MCP session and a headless CLI session, each with its real usage figure.
- **Story beat:** The team writes down when its AI teammates use the CLI and when MCP, instead of picking by habit.

#### 48.6 Interview corner: Playwright CLI and skills
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer questions on the CLI, skills, sessions and agent-driven debugging.
- **Why:** The CLI is newer than MCP; knowing why the docs recommend it shows the candidate reads current documentation.
- **Real example:** The buggy-build debugging session from 48.4, retold as answers.
- **Analogy:** A short quiz at the end of a workshop, so the hands remember what the eyes saw.
- **Demo:** none
- **Interview questions:** 1) What is `playwright-cli` and how is it different from Playwright MCP? 2) How does an agent debug a failing test with it? 3) How do sessions and storage state work in the CLI?
- **Sketchboard:** 1) Question cards with arrows to the section's pictures: shelf manual, two telephones, car on a lift.
- **Docs:** https://playwright.dev/docs/getting-started-cli , https://playwright.dev/agent-cli/commands/test-debugging
- **Real on screen:** Five to ten second clips, one per card: the skill folder, the two named sessions, the `--debug=cli` attach line and the agent's finding on the buggy build, and https://playwright.dev/agent-cli/commands/test-debugging.
- **Story beat:** Asked about agent debugging, the engineer retells the buggy-build session from Orderly.

### Section 49: Test agents: planner, generator, healer  (7 lectures, about 40 min)
The learner sets up Playwright's three test agents and runs each one against Orderly through our own fixtures. By the end they know what each agent takes in and produces, what the healer does when it thinks the app is broken, and where these agents stop being useful.

#### 49.1 `init-agents` and what it writes
- **Type:** demo · **Length:** 6 min
- **Goal:** Run `npx playwright init-agents --loop=<client>` and name every file it creates and what each is for.
- **Why:** The agents are "collections of instructions and MCP tools" written into your repo. If you do not read them you cannot tell what they will do. Note that they use a bundled test MCP server, not `@playwright/mcp`; students mix the two up.
- **Real example:** Running it in the Orderly framework repo for Claude Code and for VS Code, and comparing the two sets of files.
- **Analogy:** Hiring three temps through an agency: read the job cards the agency hands them before they start.
- **Demo:** Browser: none needed; the docs page beside the terminal · IDE: `init-agents --help` with its `--loop` choices, then the generated agent definitions, MCP file, specs folder and seed test · Run: the command output for `--loop=claude` and `--loop=vscode`
- **Interview questions:** 1) What does `init-agents` generate? 2) Which MCP server do the test agents use? 3) What does the VS Code loop need to work?
- **Sketchboard:** 1) Three temps at a door, each holding a job card: "plans", "writes", "repairs".
- **3D scene (Three.js):** Three robot stations on a conveyor labelled "planner", "generator" and "healer", with the cards each station passes to the next.
- **Docs:** https://playwright.dev/docs/test-agents , research/04 section 7 (local run on playwright@1.66.0)
- **VERIFY:** The docs list four loops, the 1.66.0 binary six; re-read docs for 1.66 and show `--help` on camera. The docs label a `--loop=vscode` snippet as Claude Code; do not repeat it.
- **Real on screen:** https://playwright.dev/docs/test-agents at the init-agents part beside the real terminal with `init-agents --help` and its loop choices, then the files written for `--loop=claude` and `--loop=vscode` in the IDE.
- **Story beat:** Three more AI teammates arrive through an agency, and the team reads their job cards before they start.

#### 49.2 The seed test, using our fixtures
- **Type:** demo · **Length:** 5 min
- **Goal:** Write a seed test that imports the framework's `test` so every agent starts signed in, on a reset workspace.
- **Why:** The planner runs the seed test to execute global setup, project dependencies, fixtures and hooks, and uses it as the example for generated tests. A seed on plain `@playwright/test` makes the agents ignore our framework.
- **Real example:** A seed that lands on Orderly's dashboard as manager, after the workspace reset the fixtures already do.
- **Analogy:** The first row a knitter casts on: every later row copies its width and stitch.
- **Demo:** Browser: Orderly dashboard reached by the seed test · IDE: the generated `seed.spec.ts`, then ours importing from the framework fixtures · Run: the seed test passing in the terminal and in UI mode
- **Interview questions:** 1) What is a seed test for? 2) Why should it import your own fixtures? 3) What does the planner do with it?
- **Sketchboard:** 1) Knitting needles with a first row done and later rows copying it. 2) A starting block on a running track with three runners lined up behind it.
- **Docs:** https://playwright.dev/docs/test-agents
- **VERIFY:** The fixture names and import path come from the framework part of this course.
- **Real on screen:** https://playwright.dev/docs/test-agents at the seed test part, the generated seed.spec.ts and then ours importing the framework fixtures in the IDE, and the seed passing in the terminal and in UI mode on the Orderly dashboard.
- **Story beat:** The AI teammates copy whatever the seed test does, so the seed must use the team's framework.

#### 49.3 Planner: from a request to a spec
- **Type:** demo · **Length:** 6 min
- **Goal:** Give the planner a clear request and read the Markdown plan it saves under `specs/`.
- **Why:** The plan is plain Markdown with scenarios, steps and expected results, so a person can prune it before any code exists. Skipping the plan and asking for tests directly removes the cheapest review point.
- **Real example:** "Generate a plan for creating and editing a customer" on Orderly.
- **Analogy:** An architect's drawing: cheap to change with a pencil, expensive to change after the walls are up.
- **Demo:** Browser: the planner's browser walking the customers pages · IDE: the saved plan with its overview, numbered scenarios, steps and expected results; a person deleting two weak scenarios · Run: the planner session in the agent panel
- **Interview questions:** 1) What does the planner take as input? 2) What is in a plan and where is it saved? 3) Why review the plan before generating tests?
- **Sketchboard:** 1) An architect's drawing on a table, a person rubbing out one room with an eraser.
- **3D scene (Three.js):** A request card enters the planner station, which explores a browser block and sends out a neat stack of scenario cards labelled "plan".
- **Docs:** https://playwright.dev/docs/test-agents
- **VERIFY:** narration is adjusted to the real session. The docs show prompt examples as screenshots only, so prompt wording comes from our own run.
- **Real on screen:** A real planner session in the agent panel: the request, the planner's browser on Orderly /customers, the saved Markdown plan under specs in the IDE, and a person deleting two weak scenarios, with https://playwright.dev/docs/test-agents at the planner part.
- **Story beat:** The planner teammate drafts the customers plan, and a person rubs out the weak rooms before anything is built.

#### 49.4 Generator: from the spec to tests
- **Type:** demo · **Length:** 6 min
- **Goal:** Run the generator on the pruned plan and judge the tests it writes against our framework rules.
- **Why:** The generator "verifies selectors and assertions live" as it performs the scenarios, which beats code written blind. But the docs say generated tests "may include initial errors", and nothing makes them use our page objects unless the seed and the rule files say so.
- **Real example:** Tests generated from the customers plan, compared with a hand-written customers test from earlier in the course.
- **Analogy:** A builder following the drawing: fast, but they use their own habits unless the site rules are on the wall.
- **Demo:** Browser: the generator performing the steps on Orderly · IDE: a generated file with its spec and seed header comments and step comments; the same test reshaped into our layers · Run: the generated tests' first real run, pass or fail as it happens
- **Interview questions:** 1) How does the generator check its locators? 2) How do you trace a generated test back to its plan? 3) What do you review in a generated test?
- **Sketchboard:** 1) A builder with a drawing in one hand, and a "site rules" board on the wall behind.
- **3D scene (Three.js):** The plan stack enters the generator station, which turns each scenario card into a test block and runs it against the browser until it lights green.
- **Docs:** https://playwright.dev/docs/test-agents
- **VERIFY:** narration is adjusted to the real session. Never promise what the generated code looks like.
- **Real on screen:** A real generator session performing the plan on Orderly, the generated file with its comments in the IDE, the same test reshaped into the framework layers, and its first real run as it happened, with https://playwright.dev/docs/test-agents at the generator part.
- **Story beat:** The generator teammate writes tests fast, using its own habits unless the site rules are on the wall.

#### 49.5 Healer on a real failure, and "skip if the app is broken"
- **Type:** demo · **Length:** 7 min
- **Goal:** Run the healer on a failing test and decide whether its patch, or its skip, is acceptable.
- **Why:** The healer replays steps, suggests a patch (locator update, wait adjustment, data fix) and re-runs. Its output is "a passing test, or a skipped test if the healer believes that functionality is broken". A silent skip or a stretched wait can hide a real bug, so a person must read every change.
- **Real example:** Two failures: a renamed button on the order form (test is stale) and a planted defect in the buggy build (app is wrong).
- **Analogy:** A mechanic told "make the warning light go off": a good one fixes the fault, a bad one removes the bulb.
- **Demo:** Browser: the healer replaying on Orderly, normal build then buggy build · IDE: the diff the healer proposes in each case · Run: red run, healer session, final run; the skipped test shown in the report
- **Interview questions:** 1) What does the healer do when it believes the app is broken? 2) Why is auto-healing risky? 3) Which healer changes would you reject?
- **Sketchboard:** 1) A dashboard warning light, one hand repairing the engine, another hand unscrewing the bulb. 2) A fork: "test was wrong, repair" and "app is wrong, report".
- **3D scene (Three.js):** A red test block reaches the healer station, which inspects the browser and swaps one part, then sends it on green or stamps it "skipped, app broken".
- **Docs:** https://playwright.dev/docs/test-agents
- **VERIFY:** narration is adjusted to the real session. The healer may fix, skip or stop; script all three outcomes as possible.
- **Real on screen:** Two real healer sessions on Orderly, normal build then buggy build, the diff it proposes for each in the IDE, the final runs, and the skipped test in the HTML report, with https://playwright.dev/docs/test-agents at the healer part.
- **Story beat:** The healer teammate turns a red test green, and the team checks whether it fixed the engine or removed the bulb.

#### 49.6 Regenerating after upgrades, and honest limits
- **Type:** concept · **Length:** 5 min
- **Goal:** State the upgrade rule for agent definitions and list what the test agents do not do for you.
- **Why:** The docs say the definitions "should be regenerated whenever Playwright is updated to pick up new tools and instructions". And the docs page states no model requirements and no limitations list, so we report our own measured limits and do not sell magic.
- **Real example:** Our upgrade checklist for the Orderly repo: bump Playwright, re-run `init-agents`, review the diff of the definitions, re-run the seed.
- **Analogy:** Reprinting the staff handbook after the company changes its rules: old copies still look official and are wrong.
- **Demo:** none
- **Interview questions:** 1) What must you do with test agents after a Playwright upgrade? 2) Name two limits of planner, generator and healer. 3) Would you run the healer unattended in CI? Why not?
- **Sketchboard:** 1) Two handbooks, one stamped "old" in a bin, one new on the desk. 2) A balance scale: "speed" on one side, "review time" on the other.
- **Docs:** https://playwright.dev/docs/test-agents , research/01 section 8 (UNVERIFIED items)
- **VERIFY:** `--run-agents <mode>` and `page.perform` appear only in a CLI options table; leave them out unless the docs explain them. Limits named in narration must come from our logged sessions.
- **Real on screen:** https://playwright.dev/docs/test-agents at the note on regenerating after upgrades, then the real diff of the agent definitions after re-running init-agents on a Playwright bump in the Orderly repo, and the seed re-run in the terminal.
- **Story beat:** Orderly upgrades Playwright, and the AI teammates' handbooks must be reprinted, or they follow old rules.

#### 49.7 Interview corner: test agents
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain planner, generator and healer with inputs, outputs and risks.
- **Why:** "Have you used Playwright agents?" is now a common question; the strong answer includes where they failed.
- **Real example:** The customers plan, the generated tests and the two healer cases, retold as answers.
- **Analogy:** Describing a relay race: who carries the baton, where it is handed over, where it gets dropped.
- **Demo:** none
- **Interview questions:** 1) What are the three Playwright test agents and what does each produce? 2) What is the seed test and why does it matter? 3) When would you not trust the healer's result?
- **Sketchboard:** 1) Three relay runners passing a baton, a referee watching the handovers.
- **Docs:** https://playwright.dev/docs/test-agents
- **Real on screen:** Five to ten second clips, one per card: the init-agents files, the seed run, the pruned plan, a generated test, and the healer's skip in the report, with https://playwright.dev/docs/test-agents shown once.
- **Story beat:** An interviewer asks about Playwright's test agents, and the engineer tells where Orderly's relay dropped the baton.

### Section 50: Teaching the AI your framework  (9 lectures, about 57 min)
This is the core of the part. The learner writes the project handbook (`AGENTS.md` / `CLAUDE.md`) and six skills that encode the framework's layers and rules, then proves on a real run that the same prompt gives better code with them than without.

#### 50.1 The project handbook: `AGENTS.md` and `CLAUDE.md`
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain what a rule file is, which agent reads which file, and why one handbook must be the single source.
- **Why:** An agent starts every session knowing nothing about our layers. A rule file is loaded each time, so the rules arrive without anyone retyping them. Repeating rules in every prompt is the tempting way, and people forget half of them.
- **Real example:** The owner's previous course: `CLAUDE.md` holds the rules and a short `AGENTS.md` tells other agents to read it, so there is one text to keep right.
- **Analogy:** The site rules board at a building-site gate: every worker passes it on the way in, every day.
- **Demo:** none
- **Interview questions:** 1) What is `AGENTS.md` and which tools read it? 2) How do `CLAUDE.md` and `AGENTS.md` relate in one repo? 3) Why not put the rules in the prompt?
- **Sketchboard:** 1) A building-site gate with a rules board, workers walking past it. 2) One handbook with arrows to three different helpers.
- **3D scene (Three.js):** A handbook block sits on top of a stack labelled "repo". Every agent that enters reads its plain section cards first, labelled "rules", "layers" and "how to run".
- **Docs:** https://agents.md/ , https://code.claude.com/docs/en/memory , https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions
- **Real on screen:** A Mermaid component diagram of the handbook, skills and per-tool rule files feeding each agent, drawn from the repo's AGENTS.md, CLAUDE.md and skills folder and shown beside them in the IDE, then https://agents.md/ and https://code.claude.com/docs/en/memory.
- **Story beat:** Every AI teammate starts each session blank, so the team posts its rules at the gate.

#### 50.2 Writing the handbook: what belongs in it and what does not
- **Type:** demo · **Length:** 7 min
- **Goal:** Write Orderly's handbook with five parts: what this repo is, commands, the layers table, the rules, and the definition of done.
- **Why:** Short and exact beats long and complete; the Claude Code docs target under 200 lines per file. In: commands that exist, layers with "must not" per layer, rules the checker enforces, "facts that are easy to get wrong". Out: tutorials, history, secrets, anything the code already says.
- **Real example:** Rules carried over from the previous course and rewritten for Playwright: tests import only from the fixtures, no fixed waits, no bent assertions when the app is wrong, never commit or push.
- **Analogy:** A one-page kitchen card by the stove, not the whole cookbook.
- **Demo:** Browser: none needed; the rendered handbook on the repo page · IDE: the handbook written section by section, each rule next to the code or check it mirrors; `@path` imports for longer docs · Run: a fresh agent session asked "what are the rules here?" answering from the file
- **Interview questions:** 1) What sections does a good agent rule file have? 2) What should you leave out? 3) What is a "definition of done" for an agent?
- **Sketchboard:** 1) A single card pinned by a stove with five short lines, a thick cookbook closed on the shelf.
- **Docs:** https://code.claude.com/docs/en/memory ; mobilewright-course `CLAUDE.md` and `AGENTS.md`
- **VERIFY:** narration is adjusted to the real session. Layer names, commands and rule ids must be copied from the framework part of this course, not from the previous course.
- **Real on screen:** The handbook written section by section in the IDE, each rule beside the check it mirrors and its layers table matching the Mermaid layer diagram from 32.2, the rendered handbook on the repo page, a fresh real session answering what the rules are, and https://code.claude.com/docs/en/memory.
- **Story beat:** The team writes one short kitchen card for its AI teammates, not the whole cookbook.

#### 50.3 Skills as task recipes: the anatomy of a `SKILL.md`
- **Type:** demo · **Length:** 6 min
- **Goal:** Write one skill with frontmatter (`name`, `description`) and numbered steps, and call it by name.
- **Why:** The handbook says what is always true; a skill says how to do one task. Putting every recipe in the handbook makes it long and always loaded. A skill is loaded when its description matches or when you type `/name`.
- **Real example:** The shape that worked before: know the scenario, read before writing, decide the lowest layer, write, prove it, report, do not commit.
- **Analogy:** The handbook is the kitchen rules; a skill is a recipe card you take out only for that dish.
- **Demo:** Browser: none needed · IDE: `.claude/skills/<name>/SKILL.md` built up: frontmatter, steps, the "where it goes" table, the finish report; `allowed-tools` and `disable-model-invocation` named as options · Run: the agent picking the skill from the description, then invoked as `/name`
- **Interview questions:** 1) What is the difference between a rule file and a skill? 2) What does the `description` in a skill do? 3) What makes a skill's last step useful?
- **Sketchboard:** 1) A recipe box with labelled cards, one card pulled out next to a wall poster of kitchen rules.
- **3D scene (Three.js):** A recipe card unfolds into stacked steps labelled "when to use", "steps" and "checks", and an agent block follows it one step at a time.
- **Docs:** https://code.claude.com/docs/en/skills ; mobilewright-course `.claude/skills/write-test/SKILL.md`
- **VERIFY:** narration is adjusted to the real session.
- **Real on screen:** https://code.claude.com/docs/en/skills at the frontmatter part, a SKILL.md built up in the IDE beside a Mermaid flowchart of its numbered steps drawn from it, and a real session picking the skill from its description, then invoked by name.
- **Story beat:** The AI teammates did tasks in a different order each time, so each task gets a recipe card.

#### 50.4 Three skills for building: `explore-app`, `write-test`, `add-page-object`
- **Type:** demo · **Length:** 7 min
- **Goal:** Read and run the three skills that take a feature from unknown to automated.
- **Why:** Each has one outcome and one hard stop. `explore-app` ends in scenarios, not code. `write-test` adds what is missing in the lowest layer first and proves the test with repeated runs. `add-page-object` creates the class, registers the fixture and adds one proving test. Without them the agent does all three at once, badly.
- **Real example:** Orderly's kanban board: explore it, add its page object, write one drag-and-drop test.
- **Analogy:** Three stations on an assembly line: each does one job and hands on a finished part.
- **Demo:** Browser: the agent on the kanban board · IDE: the three skill files, then the scenario file, the new page object and fixture entry, the new test · Run: the agent's check command and repeated test runs
- **Interview questions:** 1) Why does the exploring skill forbid writing tests? 2) Where should a new locator go when an agent needs one? 3) What should an agent do when an element has no stable locator?
- **Sketchboard:** 1) An assembly line with three stations and a part moving along. 2) A stop sign beside a worker holding a part with a missing label.
- **Docs:** mobilewright-course skills `explore-app`, `write-test`, `add-screen` ; https://code.claude.com/docs/en/skills
- **VERIFY:** narration is adjusted to the real session. `add-page-object` is this course's version of `add-screen`; page-object shape must respect the 1.65 `useDefineForClassFields` change.
- **Real on screen:** A Mermaid component diagram of the three skills and the framework layers each one writes to, drawn from the skill files and layer folders, then a real session on Orderly /tasks: the scenario file, the new page object, the fixture entry, the new test and the repeated runs.
- **Story beat:** The AI teammate takes Orderly's kanban board from unknown to automated, one station at a time.

#### 50.5 Three skills for checking: `review-test`, `triage-failure`, `map-framework`
- **Type:** demo · **Length:** 7 min
- **Goal:** Use the three read-only skills: review a diff, classify a failure, and map the framework for a newcomer.
- **Why:** These skills read and explain; they do not edit unless asked. `review-test` runs the machine checks first, then asks what a machine cannot: could this pass when the feature is broken? `triage-failure` sorts into app bug, test bug, flaky or environment, with evidence. `map-framework` writes only what it read from files.
- **Real example:** Review the kanban test from 50.4, triage one failed Orderly run, and build the five maps of our framework.
- **Analogy:** A building inspector, a doctor doing triage, and a map-maker: all three look and report, none of them rebuilds.
- **Demo:** Browser: the HTML report of a failed run · IDE: the three skill files; the review findings with file and line; the triage note; the maps folder · Run: the agent sessions and the check command
- **Interview questions:** 1) What two questions should every test review ask? 2) How do you tell an app bug from a test bug from a flaky test? 3) Why should a triage agent never propose "raise the timeout" first?
- **Sketchboard:** 1) Three figures: an inspector with a checklist, a nurse sorting patients into four chairs, a map-maker with a compass.
- **Docs:** mobilewright-course skills `review-test`, `triage-failure`, `map-framework`
- **VERIFY:** narration is adjusted to the real session. Triage evidence for web runs (trace, report, JUnit) must match the reporters set up earlier in this course.
- **Real on screen:** A Mermaid component diagram of the three read-only skills and what each reads, drawn from the skill files, then real sessions: review findings with file and line, the triage note beside a failed run's HTML report, and the maps folder in the IDE.
- **Story beat:** The AI teammates now review, triage and map, and none of them is allowed to rebuild.

#### 50.6 The same rules for Copilot and Cursor
- **Type:** demo · **Length:** 6 min
- **Goal:** Give Copilot and Cursor users the same handbook without keeping three copies.
- **Why:** Teams mix tools. Copilot reads `.github/copilot-instructions.md`, path-scoped `.github/instructions/NAME.instructions.md` files with `applyTo`, and `AGENTS.md`. Cursor rules are `.mdc` files in `.cursor/rules` with `description`, `globs`, `alwaysApply`, and it supports `AGENTS.md`. So `AGENTS.md` is the shared root and the tool files stay thin.
- **Real example:** One path-scoped rule for the tests folder in each tool, pointing at the same handbook.
- **Analogy:** One company policy, printed on different letterheads for different offices.
- **Demo:** Browser: none needed · IDE: the Copilot instruction files and the Cursor rule file beside `AGENTS.md` · Run: the same question asked in VS Code with Copilot and in Cursor, both citing the rules
- **Interview questions:** 1) Where do repository instructions for Copilot live? 2) How do you scope a rule to one folder in Copilot and in Cursor? 3) How do you avoid three diverging copies of the rules?
- **Sketchboard:** 1) One policy sheet copied onto three different letterheads, an arrow from each back to the original.
- **Docs:** https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions , https://code.visualstudio.com/docs/copilot/customization/custom-instructions , https://docs.grok.com/build/agents-window/rules
- **VERIFY:** narration is adjusted to the real session. Cursor was reported renamed to Grok Build around 2026-12-01; confirm the product name and docs URL on recording day. Copilot prompt files are UNVERIFIED; leave out.
- **Real on screen:** https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions and https://docs.grok.com/build/agents-window/rules, the Copilot and Cursor rule files beside AGENTS.md in the IDE with a Mermaid diagram of them pointing at one handbook, and the same question answered in Copilot and in Cursor.
- **Story beat:** Some teammates use Copilot and some Cursor, and their AI helpers must all read the same rules.

#### 50.7 Keeping rules and code in sync: lint the rules
- **Type:** demo · **Length:** 6 min
- **Goal:** Add a check that fails the build when the handbook names a command, folder or skill that no longer exists.
- **Why:** A stale rule file is worse than none: the agent follows it with full confidence. In the previous course the pull-request checks enforced every rule a script can check; we do the same and also check the rule files themselves.
- **Real example:** Rename a script in the Orderly repo and watch the rules check go red until the handbook is updated.
- **Analogy:** A fire-exit sign that still points at a door that was bricked up last year.
- **Demo:** Browser: the failed check on the pull request page · IDE: the rules-lint script and the handbook line it caught · Run: the check failing, then passing after the fix
- **Interview questions:** 1) How do agent rule files go stale? 2) Which rules belong in a lint check and which in prose? 3) Who reviews a change to the rule files?
- **Sketchboard:** 1) A fire-exit sign pointing at a bricked-up doorway. 2) A handbook and a codebase joined by a chain with a small alarm bell on it.
- **Docs:** mobilewright-course `docs/AI-WORKFLOW.md` ("The pull-request checks enforce the ones a script can check")
- **VERIFY:** The rules-lint script is planned for this course's repo; it must exist and run in CI before scripting.
- **Real on screen:** The real pull request page with the failed rules check, the rules-lint script and the stale handbook line in the IDE, and the terminal showing the check failing, then passing after the fix. A Mermaid diagram links each handbook claim to the file it names, drawn from the script.
- **Story beat:** A renamed script left the handbook pointing at a bricked-up door, and an AI teammate walked straight into it.

#### 50.8 The same prompt, with and without the rule files
- **Type:** demo · **Length:** 7 min
- **Goal:** Run one prompt twice on real sessions and compare the two diffs against the framework's checks.
- **Why:** This is the proof for the whole section. Claims about rule files are easy to make; a side-by-side run with the same check command is evidence.
- **Real example:** "Add a test that a viewer cannot delete a customer" in a branch without the handbook and skills, then in the full repo.
- **Analogy:** Two new cooks get the same order; only one was shown the kitchen rules first.
- **Demo:** Browser: Orderly's customers page as each test runs · IDE: the two diffs side by side: where the locators went, where the data came from, any fixed waits · Run: the check command and the test run on both branches, real results
- **Interview questions:** 1) How would you show a manager that rule files are worth the effort? 2) What typical mistakes does an agent make without project rules? 3) What did the rules not fix?
- **Sketchboard:** 1) Two cooks, two plates: one neat, one messy; a rules poster behind only one cook.
- **3D scene (Three.js):** Two agent blocks build the same test side by side. Without the handbook one builds a wobbly tower. With the handbook the other builds a tower that fits the framework floors.
- **Docs:** https://code.claude.com/docs/en/memory , https://code.claude.com/docs/en/skills
- **VERIFY:** narration is adjusted to the real session. Both runs are recorded as they happen; if the no-rules run is fine, the lecture says so.
- **Real on screen:** Two real sessions with the same prompt, recorded as they happen: the two diffs side by side in the IDE, the check command and test runs on both branches, and Orderly /customers as each test runs, with the Mermaid layer diagram marking where each diff's code landed.
- **Story beat:** The team proves its rules work by giving two AI teammates the same order, only one of them with the rules.

#### 50.9 Interview corner: teaching the AI your framework
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain rule files, skills and rule linting as a system a team can maintain.
- **Why:** Few candidates can describe how they make agent output consistent. This is a senior-level answer.
- **Real example:** The with-and-without run from 50.8 as the story to tell.
- **Analogy:** Explaining how you train a new team member, not how clever they are.
- **Demo:** none
- **Interview questions:** 1) How do you make an AI agent follow your framework's architecture? 2) What is the difference between `AGENTS.md`, `CLAUDE.md` and a skill? 3) How do you keep those files from going stale?
- **Sketchboard:** 1) Question cards with arrows to the section's pictures: rules board, recipe box, fire-exit sign, two cooks.
- **Docs:** https://agents.md/ , https://code.claude.com/docs/en/memory , https://code.claude.com/docs/en/skills
- **Real on screen:** Five to ten second clips, one per card: the handbook, a skill invoked by name, the failing rules check, and the two diffs from 50.8, beside the Mermaid diagram from 50.1 and https://agents.md/.
- **Story beat:** Asked how AI teammates are made to follow the framework, the engineer tells Orderly's with-and-without story.

### Section 51: AI writes framework and test code, under guardrails  (8 lectures, about 50 min)
The agent now does real work in the Orderly framework: a UI test, a page object with its fixture, and API tests from the OpenAPI document. Its changes go through the same CI as a person's, and the learner sees where a human decision is still required and what the sessions cost.

#### 51.1 From scenario to test, inside our layers
- **Type:** demo · **Length:** 7 min
- **Goal:** Hand the agent one scenario from the catalog and get a test that uses existing fixtures, page objects and data.
- **Why:** Give the agent the scenario and the nearest existing test and it reads two files, not the repo. A bare "write a test" prompt gives a self-contained script that ignores every layer we built.
- **Real example:** A P1 scenario from 47.7: create an order, see it in the orders table and in the audit log.
- **Analogy:** Giving a tailor the pattern and a finished jacket to copy, not just the word "jacket".
- **Demo:** Browser: Orderly order form and orders table during the run · IDE: the scenario, the nearest existing test, the agent's diff · Run: the check command and the new test repeated several times, as the skill demands
- **Interview questions:** 1) What do you give an agent so its test fits your framework? 2) Why ask for repeated runs before "done"? 3) What do you read first in the agent's diff?
- **Sketchboard:** 1) A tailor with a paper pattern and a finished jacket on a stand.
- **Docs:** mobilewright-course `write-test` skill and `docs/AI-WORKFLOW.md` ; https://playwright.dev/docs/test-fixtures
- **VERIFY:** narration is adjusted to the real session.
- **Real on screen:** A real session: the scenario and nearest test handed to the agent, its tool calls, the diff in the IDE, the check command and the test repeated in the terminal, with Orderly /orders/new and /orders in the browser and https://playwright.dev/docs/test-fixtures shown briefly.
- **Story beat:** The AI teammate gets its first real ticket on Orderly: a scenario, written into the team's layers.

#### 51.2 The agent adds a page object and a fixture
- **Type:** demo · **Length:** 7 min
- **Goal:** Let the agent extend the framework itself: a new page object, its fixture, and one test that proves it.
- **Why:** Framework changes are riskier than test changes because every test inherits them. The skill forces a small, proven addition and a report of elements with no stable locator. Letting the agent put locators in the test is the tempting shortcut.
- **Real example:** Orderly's date-range picker page, which has no page object yet.
- **Analogy:** Adding one new tool to the shared toolbox: it must be labelled, tested and put in its slot.
- **Demo:** Browser: the date-range picker being read by the agent · IDE: the new class with locators assigned in the constructor, the fixture entry, the proving test · Run: typecheck, lint, architecture rules, then the test
- **Interview questions:** 1) Why is an agent changing a page object riskier than changing a test? 2) What broke page-object field initialisers in Playwright 1.65? 3) How do you prove a new page object works?
- **Sketchboard:** 1) A shared toolbox with one empty labelled slot and a hand placing a new tool in it.
- **Docs:** https://playwright.dev/docs/pom , https://playwright.dev/docs/release-notes (1.65 `useDefineForClassFields`) ; mobilewright-course `add-screen` skill
- **VERIFY:** narration is adjusted to the real session.
- **Real on screen:** A real session on the date-range picker: the agent reading the page, the new class with locators assigned in the constructor, the fixture entry and the proving test in the IDE, then typecheck, lint, architecture rules and the test in the terminal, with https://playwright.dev/docs/pom shown briefly.
- **Story beat:** The AI teammate extends the framework itself, a riskier job because every test inherits the change.

#### 51.3 The agent writes API tests from the OpenAPI document
- **Type:** demo · **Length:** 7 min
- **Goal:** Point the agent at Orderly's OpenAPI document and get API tests that use our request fixtures and include negative cases.
- **Why:** The document is a precise contract, so the agent has less to invent than on a UI. It still tends to test only the 200 path; the prompt and the skill must ask for the error cases the contract lists.
- **Real example:** The document at `/api/openapi.json`: pagination and sorting on a list, and the 409 and 422 errors and `If-Match` behaviour the app is planned to have.
- **Analogy:** Giving an inspector the building code, so they check against the rules and not against what they see.
- **Demo:** Browser: Swagger UI for Orderly · IDE: the OpenAPI document, the agent's new API tests, the existing API client they reuse · Run: the API project run in the terminal and the HTML report
- **Interview questions:** 1) Why is an OpenAPI document good input for an agent? 2) Which cases does an agent usually skip in API tests? 3) How do you check a generated API test is not just asserting status 200?
- **Sketchboard:** 1) An inspector holding a rule book against a wall, ticking items. 2) A contract sheet with two columns: "what must come back" and "what must be refused".
- **Docs:** https://playwright.dev/docs/api-testing , research/03 section 7.1
- **VERIFY:** narration is adjusted to the real session. Use only endpoint paths that exist in the built app's OpenAPI document.
- **Real on screen:** Orderly /api/docs in Chrome and the document at /api/openapi.json, a real session reading it, the new API tests beside the reused client in the IDE, and the API project run and HTML report, with https://playwright.dev/docs/api-testing shown briefly.
- **Story beat:** The AI teammate writes API tests from Orderly's contract, and the team makes sure the error cases are there.

#### 51.4 Review workflow: the agent's PR passes the same CI
- **Type:** demo · **Length:** 6 min
- **Goal:** Take an agent's change through review: agent review first, then the pipeline, then a person.
- **Why:** There is one bar. Agent code gets typecheck, lint, architecture rules and tests exactly like human code, with no special lane. Trusting the agent's own "all tests pass" message is the tempting alternative.
- **Real example:** The branch from 51.1 and 51.2 opened as a pull request on the Orderly framework repo.
- **Analogy:** A new driver takes the same driving test as everyone else, on the same road.
- **Demo:** Browser: the pull request with its checks, one red then green · IDE: the `review-test` findings and the fix · Run: the GitHub Actions run with each gate
- **Interview questions:** 1) How do you review AI-written test code? 2) Which checks can a machine do, and which need a person? 3) Would you let an agent merge its own pull request?
- **Sketchboard:** 1) A row of four gates on a road, the same car passing each; a person standing at the last gate.
- **Docs:** https://playwright.dev/docs/ci-intro ; mobilewright-course `review-test` skill
- **VERIFY:** narration is adjusted to the real session. Gate names and commands come from the CI part of this course.
- **Real on screen:** https://playwright.dev/docs/ci-intro shown briefly, then the real pull request on GitHub with its checks red then green, the review-test findings and the fix in the IDE, and the GitHub Actions run with each gate.
- **Story beat:** The AI teammate's pull request takes the same driving test as everyone else's on the team.

#### 51.5 Agent-run triage of a red CI run, from traces
- **Type:** demo · **Length:** 7 min
- **Goal:** Have the agent read a failed CI run's report and traces and write a short diagnosis: what failed, class, confidence, next step.
- **Why:** Reading ten failures by hand is slow, and often several are one problem. The agent drafts the diagnosis; it is a starting point for a person, not a verdict, and it costs tokens on each failed run.
- **Real example:** A CI run of the suite against Orderly's buggy build: some real defects, one stale test.
- **Analogy:** A triage nurse: sorts quickly, writes a note, and the doctor still decides.
- **Demo:** Browser: the red GitHub Actions run and the merged HTML report · IDE: the downloaded traces, `npx playwright trace` output read by the agent, the diagnosis note · Run: the agent session, then the command that proves a suspected flaky test
- **Interview questions:** 1) What evidence does a triage need? 2) How do you prove a test is flaky and not broken? 3) Why keep the agent's diagnosis as a comment and not an automatic fix?
- **Sketchboard:** 1) A nurse sorting patients into four chairs with plain labels: app, test, flaky, environment.
- **Docs:** https://playwright.dev/docs/trace-viewer , https://playwright.dev/docs/release-notes (1.59 `npx playwright trace`) ; mobilewright-course `triage-failure` skill
- **VERIFY:** narration is adjusted to the real session. Check `npx playwright trace` subcommands on the installed version.
- **Real on screen:** The real red GitHub Actions run against the buggy build, the merged HTML report, the downloaded traces, the `npx playwright trace` output read by the agent with subcommands checked on the installed version, the diagnosis note, and https://playwright.dev/docs/trace-viewer.
- **Story beat:** A red run against Orderly's buggy build lands overnight, and the AI teammate drafts the triage note for a person.

#### 51.6 Where a human must decide
- **Type:** concept · **Length:** 5 min
- **Goal:** Name the decisions that stay with a person in every agent workflow.
- **Why:** From the previous course's checklist: is the scenario worth testing, does the assertion check behaviour or only that a page appeared, is anything true by accident, did it duplicate a helper, did it pass for the right reason, are the tags right. An agent will happily automate things nobody cares about.
- **Real example:** An agent-written Orderly test that asserts the total equals a number that only matches the seed data by chance.
- **Analogy:** Autopilot flies the plane; the pilot still decides whether to take off and where to land.
- **Demo:** none
- **Interview questions:** 1) What must a human still review in AI-written tests? 2) Give an example of a test that passes for the wrong reason. 3) What should an agent do when the app, not the test, is wrong?
- **Sketchboard:** 1) A cockpit: autopilot switch on, the pilot's hand on a lever marked "decide". 2) A checklist of six plain questions with a pencil.
- **Docs:** mobilewright-course `docs/AI-WORKFLOW.md` ("What a person must still review")
- **Real on screen:** The real agent-written Orderly test whose total matches the seed only by chance, beside its green run in the terminal and the order on /orders in Chrome, then the review checklist file in the IDE.
- **Story beat:** The AI teammate's test is green for the wrong reason, and only a person can tell.

#### 51.7 Cost and speed, measured on real sessions
- **Type:** demo · **Length:** 5 min
- **Goal:** Read the token and time figures of the recorded sessions and apply five habits that keep cost down.
- **Why:** "AI is faster" means little without numbers. We show our own sessions. The habits from the previous course: read text not pictures, name the nearest existing test, one feature per session, let scripts do the checking, do not have the agent look at passing runs.
- **Real example:** The sessions from 47.7, 48.4 and 51.1, with MCP versus CLI for the same task.
- **Analogy:** A taxi meter: you only drive sensibly once you can see it running.
- **Demo:** Browser: none needed · IDE: the session usage summaries and the table of measured figures kept in the repo · Run: one short task run both ways with its usage shown at the end
- **Interview questions:** 1) What makes an agent session expensive? 2) Why are text snapshots cheaper than screenshots? 3) Should agents run inside CI on every run?
- **Sketchboard:** 1) A taxi meter with a rising bar, a passenger choosing the short route on a map.
- **Docs:** https://playwright.dev/docs/getting-started-cli (token cost positioning) ; mobilewright-course `docs/AI-WORKFLOW.md` ("Keeping the cost down", "Agents in CI")
- **VERIFY:** narration is adjusted to the real session. Every number on screen comes from a logged session; no figures before the sessions exist.
- **Real on screen:** The real usage summaries at the end of the recorded sessions, the table of measured figures in the repo, and one short task run both ways with its usage shown, with https://playwright.dev/docs/getting-started-cli at its token cost part. No figure appears before its session is logged.
- **Story beat:** Management asks what the AI teammates cost, and the team shows the meter from real sessions.

#### 51.8 Interview corner: AI under guardrails
- **Type:** interview · **Length:** 6 min
- **Goal:** Describe an end-to-end agent workflow and its controls as you would to a hiring manager.
- **Why:** The question behind "do you use AI?" is "can I trust what you ship?". This lecture rehearses that answer.
- **Real example:** Scenario, test, page object, API tests, pull request, triage: the section retold as one story.
- **Analogy:** A pilot's briefing: what the automation does, what I do, what happens when it fails.
- **Demo:** none
- **Interview questions:** 1) Walk me through how you use an agent to add a test to an existing framework. 2) How do you stop AI-written tests lowering quality? 3) How do you measure whether the agent saves time?
- **Sketchboard:** 1) Question cards with arrows to the section's pictures: tailor, gates, nurse, cockpit, taxi meter.
- **Docs:** mobilewright-course `docs/AI-WORKFLOW.md` ; https://playwright.dev/docs/test-agents
- **Real on screen:** Five to ten second clips, one per card: the scenario-to-test diff, the page object's proving test, the pull request gates, the triage note and the usage table, with https://playwright.dev/docs/test-agents shown once.
- **Story beat:** Asked whether AI-assisted work can be trusted, the engineer tells Orderly's agent story end to end.

### Section 52: Agents with Jira and GitHub  (4 lectures, about 23 min)
The learner connects an agent to Jira through the Atlassian MCP server and to GitHub through the GitHub MCP server, and takes one ticket to a test plan and a pull request. By the end they can set the permissions and say which steps stay human.

#### 52.1 Connecting the GitHub MCP and Atlassian MCP servers
- **Type:** demo · **Length:** 6 min
- **Goal:** Add both servers to the agent, sign in, and limit what each may do.
- **Why:** With them the agent reads the ticket and the repository directly, so nobody pastes text between windows. Start narrow: the GitHub server has `--toolsets` (with `actions` opt-in) and `--read-only`; the Atlassian server signs in with OAuth 2.1 by default.
- **Real example:** A Jira project for Orderly with one story, and the course's framework repository on GitHub.
- **Analogy:** Giving a contractor two keys, each opening one room only.
- **Demo:** Browser: the Jira story and the GitHub repo · IDE: the project MCP file with both servers; `claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp`, then `/mcp` to sign in · Run: the agent listing the story and the open pull requests
- **Interview questions:** 1) What does the GitHub MCP server let an agent do? 2) How do you limit its tools? 3) How does the Atlassian MCP server authenticate?
- **Sketchboard:** 1) A contractor holding two keys, two doors with plain labels "tickets" and "code", other doors locked.
- **Docs:** https://github.com/github/github-mcp-server , https://support.atlassian.com/atlassian-rovo-mcp-server/docs/getting-started-with-the-atlassian-remote-mcp-server/ , https://code.claude.com/docs/en/mcp
- **VERIFY:** narration is adjusted to the real session. Atlassian MCP availability on Jira Free is UNVERIFIED; some search tools use Rovo credits; v1 tools move to v2 on 2027-03-01. TestRail MCP is in open beta with no published endpoint, so it is mentioned, not shown.
- **Real on screen:** https://github.com/github/github-mcp-server at the toolsets and read-only part, https://support.atlassian.com/atlassian-rovo-mcp-server/docs/getting-started-with-the-atlassian-remote-mcp-server/, the project MCP file in the IDE, the sign-in in a real session with accounts blurred, and the agent listing the Jira story and open pull requests.
- **Story beat:** The AI teammate is given two keys, one to Orderly's Jira project and one to its repository.

#### 52.2 From ticket to test plan to PR
- **Type:** demo · **Length:** 7 min
- **Goal:** Run the full chain on one story: read the ticket, write the scenario list, automate the approved scenarios, open a pull request that links the ticket.
- **Why:** The chain reuses everything built so far: the exploring skill, the writing skill, the same CI. The new part is only the two ends. A person approves between plan and code; skipping that stop is the tempting shortcut.
- **Real example:** Story: "A manager can export the customers table as CSV". The tests carry an `issue` annotation with the ticket link.
- **Analogy:** A relay with a referee at the middle handover: the baton does not move on until the referee nods.
- **Demo:** Browser: the Jira story, Orderly's customers export, the pull request · IDE: the scenario file, the new test with its annotation, the agent's pull request text · Run: the CI run on the pull request and the annotation in the HTML report
- **Interview questions:** 1) How would you take a Jira story to automated tests with an agent? 2) Where is the human approval in that chain? 3) How do you link a test to its ticket in Playwright?
- **Sketchboard:** 1) Four relay runners labelled ticket, plan, tests, review, with a referee at the second handover.
- **Docs:** https://playwright.dev/docs/test-annotations , https://github.com/github/github-mcp-server , research/04 section 5 (options A and E)
- **VERIFY:** narration is adjusted to the real session.
- **Real on screen:** A real session: the Jira story about the customers CSV export with the site blurred, the scenario file, the new test with its issue annotation, the pull request text, the CI run on it, and the annotation in the HTML report, with https://playwright.dev/docs/test-annotations shown briefly.
- **Story beat:** A manager's Jira story about the CSV export goes from ticket to pull request, with a person approving the plan.

#### 52.3 Guardrails, permissions and what stays human
- **Type:** concept · **Length:** 5 min
- **Goal:** Write the permission policy for agents that can reach Jira and GitHub.
- **Why:** An agent with write access to tickets and code can flood a board or push bad changes. The research notes a bug-per-failure reporter floods Jira unless deduplicated; the same applies to agents. People keep: merging, closing tickets, changing CI secrets, deciding a failure is a product bug.
- **Real example:** Orderly's policy: read-only by default, write only to a branch and a draft pull request, tool allowlists, tokens in secrets and never in prompts.
- **Analogy:** A trainee may draft the letter; only the manager signs and posts it.
- **Demo:** none
- **Interview questions:** 1) What permissions would you give an agent on GitHub and Jira? 2) What actions must stay with a person? 3) What can go wrong when an agent can create tickets?
- **Sketchboard:** 1) A trainee handing a draft letter to a manager who holds the pen and the stamp. 2) A board buried under identical sticky notes, one person looking dismayed.
- **Docs:** https://github.com/github/github-mcp-server , https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/extend-coding-agent-with-mcp , research/04 sections 5 and 7 (Gotchas)
- **VERIFY:** Copilot cloud agent plan tiers and the localhost limit of its built-in Playwright server are UNVERIFIED; do not state them.
- **Real on screen:** https://github.com/github/github-mcp-server at the read-only option, https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/extend-coding-agent-with-mcp at the tools allowlist, and the repo's real MCP file with its limited toolsets in the IDE.
- **Story beat:** With write access to tickets and code, the AI teammates get a policy on what only people may do.

#### 52.4 Interview corner: agents with Jira and GitHub
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain a ticket-to-PR agent workflow, its permissions and its limits.
- **Why:** Interviewers ask about "agentic" pipelines; the credible answer names the approval points and the access limits.
- **Real example:** The CSV export story from 52.2, retold as answers.
- **Analogy:** Describing who holds which key in a building, and why.
- **Demo:** none
- **Interview questions:** 1) What is the GitHub MCP server and how do you restrict it? 2) Describe a ticket to test plan to pull request flow and its approval points. 3) Which parts of that flow would you never automate?
- **Sketchboard:** 1) Question cards with arrows to the section's pictures: two keys, relay with referee, trainee and manager.
- **Docs:** https://github.com/github/github-mcp-server , https://support.atlassian.com/atlassian-rovo-mcp-server/docs/getting-started-with-the-atlassian-remote-mcp-server/
- **Real on screen:** Five to ten second clips, one per card: the MCP file with limited toolsets, the ticket-to-pull-request session from 52.2, and https://github.com/github/github-mcp-server.
- **Story beat:** An interviewer asks about agentic pipelines, and the engineer names every approval point in Orderly's flow.

## Part 11: Capstone and interview preparation

### Section 53: Capstone  (5 lectures, about 29 min)
The learner points their own suite at Orderly's buggy build and finds the planted defects without being told where they are. By the end they have a plan, a suite, a CI run and a defect report they can show on a CV and on GitHub.

#### 53.1 The brief and your test plan
- **Type:** concept · **Length:** 6 min
- **Goal:** Understand the task and write a one-page plan: which features, which risks, UI or API for each, and what "done" means.
- **Why:** The buggy build (`?build=buggy`) has 10 to 15 planted defects. Nobody gives you the list, as in a real job. Starting to code without a plan is tempting and leads to forty tests on the login page and none on orders.
- **Real example:** A plan table for Orderly: customers, orders, products, tasks, roles, API contract; each with priority and the layer that will test it.
- **Analogy:** A detective's case board before the first interview: suspects, places, what to check first.
- **Demo:** none
- **Interview questions:** 1) How do you decide what to test first in an app you have never seen? 2) What goes in a short test plan? 3) How do you decide between a UI test and an API test for a rule?
- **Sketchboard:** 1) A detective's board with pinned cards and strings between them. 2) A grid of app areas, some cells shaded darker for higher risk.
- **Docs:** research/03 section 7.2 (buggy build), https://playwright.dev/docs/best-practices
- **VERIFY:** The exact number and nature of planted defects is fixed only when the app is built; the lecture must not hint at any defect.
- **Real on screen:** Orderly's normal build in Chrome with no hint of the planted defects, the plan table in the IDE, and https://playwright.dev/docs/best-practices at its part on testing user-visible behaviour.
- **Story beat:** Orderly ships a buggy release and nobody hands over the defect list, so the plan comes first.

#### 53.2 Build: your suite against the buggy build
- **Type:** demo · **Length:** 7 min
- **Goal:** Run the framework against the buggy build through configuration, add the missing tests, and separate real defects from test mistakes.
- **Why:** The suite should not need code changes to target another build; that is what projects and config are for. And a red test is only a finding once you have checked it is the app and not the test.
- **Real example:** The instructor's reference suite: green on the normal build, red in specific places on the buggy build; one failure followed to its cause.
- **Analogy:** A metal detector sweep of a beach: a beep is not treasure until you dig and look.
- **Demo:** Browser: Orderly normal build and buggy build side by side for one failing flow · IDE: the config entry that targets the buggy build, one new test from the plan · Run: both runs in the terminal, then the trace of one real failure
- **Interview questions:** 1) How do you point one suite at two builds or environments? 2) A test goes red: what do you check before you file a bug? 3) How do you avoid writing tests that can never fail?
- **Sketchboard:** 1) A person with a metal detector on a beach, small flags where it beeped, one hole dug.
- **Docs:** https://playwright.dev/docs/test-projects , https://playwright.dev/docs/trace-viewer
- **VERIFY:** How the buggy build is selected in config depends on the built app; the demo shows one defect only, agreed with the owner, so the rest stay hidden.
- **Real on screen:** Orderly's normal and buggy builds side by side for the one agreed failing flow, the config entry in the IDE, both runs in the real terminal, then the trace of that failure in the trace viewer, with https://playwright.dev/docs/test-projects shown briefly.
- **Story beat:** The suite turns red on the buggy release, and each beep must be dug up before it counts.

#### 53.3 CI and the defect report
- **Type:** demo · **Length:** 6 min
- **Goal:** Run the capstone in GitHub Actions and write a defect report that a developer can act on.
- **Why:** A suite that only runs on your laptop proves little. And the report is the product: each defect with steps, expected, actual and evidence. A screenshot of a red terminal is the tempting, useless version.
- **Real example:** A workflow with one job for the normal build that must pass and one for the buggy build that is expected to fail, both uploading the HTML report; a report file listing each defect found with its trace.
- **Analogy:** A home inspector's report: room by room, photo, what is wrong, how serious.
- **Demo:** Browser: the GitHub Actions run and the published report · IDE: the workflow file and the defect report template in the repo · Run: the pipeline finishing, the report opened from the artifact
- **Interview questions:** 1) What makes a bug report useful to a developer? 2) How do you keep CI green when one job is expected to find defects? 3) What evidence do you attach from a Playwright run?
- **Sketchboard:** 1) An inspector's clipboard with rooms listed, a small photo clipped to each line.
- **Docs:** https://playwright.dev/docs/ci-intro , https://playwright.dev/docs/test-reporters
- **VERIFY:** Workflow steps and action versions come from the CI part of this course.
- **Real on screen:** The real GitHub Actions run with the normal-build job green and the buggy-build job red, the report opened from its artifact, the workflow file and defect report template in the IDE, and https://playwright.dev/docs/ci-intro shown briefly.
- **Story beat:** The defects from the buggy release must reach developers as a report they can act on.

#### 53.4 Presenting it on your CV and GitHub
- **Type:** concept · **Length:** 5 min
- **Goal:** Turn the capstone into a public repository and three CV lines that an interviewer can check.
- **Why:** "Knows Playwright" is on every CV. A repository with a clear README, a green pipeline and a defect report is evidence. Copying the course repo unchanged is the tempting move and interviewers spot it.
- **Real example:** A README outline: what the app is, the layers diagram, how to run, the CI badge, the defects found, what you would do next.
- **Analogy:** A carpenter brings a chair they made to the interview, not a list of tools they own.
- **Demo:** none
- **Interview questions:** 1) Walk me through your framework repository. 2) What is in your README and why? 3) What would you improve if you had another week?
- **Sketchboard:** 1) A carpenter carrying a chair into an interview room. 2) A page layout sketch: title, diagram box, badge, short list.
- **Docs:** research/02 (positioning and gaps), the course repository README
- **VERIFY:** Licence and reuse terms for publishing work based on the course repo must be stated by the owner.
- **Real on screen:** The reference capstone repository on GitHub: the README with its layers diagram rendered from Mermaid, the green CI badge and the defect report, then the Actions run the badge links to.
- **Story beat:** The buggy release is caught, and the work becomes a repository an interviewer can open.

#### 53.5 Interview corner: your capstone
- **Type:** interview · **Length:** 5 min
- **Goal:** Tell the capstone as a two-minute story: task, approach, what you found, what you learned.
- **Why:** Project questions decide most interviews. A rehearsed, honest story with numbers beats feature lists.
- **Real example:** The learner's own run: tests written, defects found, defects missed and why.
- **Analogy:** A short match report: the score, the key moments, what you would change next time.
- **Demo:** none
- **Interview questions:** 1) Tell me about a project where your tests found real defects. 2) Which defect was hardest to catch and why? 3) Which defects did you miss, and what does that tell you about your suite?
- **Sketchboard:** 1) A story arc drawn as a hill with four flags: task, approach, findings, lessons.
- **Docs:** research/03 section 7.2
- **Real on screen:** Five to ten second clips from the reference capstone run, one per card: the plan table, the red buggy-build job, one trace and the defect report.
- **Story beat:** In the interview, the engineer tells the buggy-release story in two minutes: task, approach, findings, lessons.

### Section 54: Interview preparation  (8 lectures, about 56 min)
A question bank by theme, each question tied to the lecture that answers it. By the end the learner has answered about eighty real interview questions aloud and practised live-coding tasks and the "tell me about your framework" answer.

#### 54.1 Question bank: Playwright fundamentals
- **Type:** interview · **Length:** 7 min
- **Goal:** Answer the opening-round questions on what Playwright is and how a test runs, in under a minute each.
- **Why:** First-round screens are lost on basics said vaguely. We answer with current facts, not five-year-old tutorial lines.
- **Real example:** Each answer points at something the learner did on Orderly or TodoMVC.
- **Analogy:** Scales before a concert: simple, and the first thing the listener judges.
- **Demo:** none
- **Interview questions:** 1) What is Playwright Test, and how does it differ from the Playwright library? (2.5) 2) Which Node.js versions does it support today? (3.1) 3) Which browsers does it run, and what are Chrome for Testing and the headless shell? (2.5, 16.3) 4) What is a browser context and why does each test get a new one? (17.1) 5) What does codegen give you and what must you fix afterwards? (6.6, 12.1) 6) What is in a trace and which trace modes exist? (31.2, 31.3) 7) What are the runner's default timeouts? (18.1) 8) What is UI mode and how does it differ from `--debug`? (12.2, 12.3) 9) Name three APIs old tutorials teach that are now removed or deprecated. (7.10, 8.2, 9.5) 10) How do you keep the installed version, the docs and the Docker image in step? (36.6)
- **Sketchboard:** 1) A stack of ten question cards with a one-minute sand timer beside it.
- **Docs:** https://playwright.dev/docs/intro , https://playwright.dev/docs/browsers , https://playwright.dev/docs/test-timeouts , research/01 section 7.0
- **Real on screen:** One five to ten second clip per question from the lecture it cites: the Library and Test comparison, a fresh context, a trace, UI mode, and https://playwright.dev/docs/intro at the system requirements part.
- **Story beat:** The buggy release is behind the engineer, and the first interview round opens with the basics.

#### 54.2 Question bank: locators, waiting and assertions
- **Type:** interview · **Length:** 7 min
- **Goal:** Answer the questions that separate people who copy selectors from people who understand auto-waiting.
- **Why:** This is the most asked theme, and where outdated answers (`waitForTimeout`, `.first()` to silence strict mode) cost offers.
- **Real example:** Orderly's customers table, toasts, iframes and web components as the examples in each answer.
- **Analogy:** A driving examiner watching your mirrors, not your speed.
- **Demo:** none
- **Interview questions:** 1) In what order do you choose locators, and why role first and test id as fallback? (7.2, 7.4) 2) What is strict mode and why is `.first()` the wrong fix? (7.7) 3) Name the actionability checks, including "not inert". (9.1) 4) Why avoid `page.waitForTimeout`, and what replaces it? (9.5) 5) What is a web-first assertion? (10.1) 6) How do `expect.poll` and `expect.toPass` differ, including default timeouts? (10.6) 7) How do you match only visible elements today? (7.9) 8) How do you narrow a locator: `filter`, `and()`, `or()`, `within()`? (7.5, 7.6) 9) How do you work inside iframes and shadow DOM, and what is the limit? (7.9, 11.2) 10) `fill()` or `pressSequentially()`: when each? (8.2) 11) What does a bare `-u` update? (23.4) 12) When is an aria snapshot better than a screenshot? (23.5)
- **Sketchboard:** 1) A target with rings labelled from "what the user sees" in the centre to "how the page is built" at the edge.
- **Docs:** https://playwright.dev/docs/locators , https://playwright.dev/docs/actionability , https://playwright.dev/docs/test-assertions , https://playwright.dev/docs/aria-snapshots
- **Real on screen:** One five to ten second clip per question: Orderly /customers with the DevTools Accessibility pane for role-first locators, a strict mode violation in a trace, the checks table at https://playwright.dev/docs/actionability, and a toast assertion run.
- **Story beat:** The second round probes locators and waiting, and each answer points at something done on Orderly.

#### 54.3 Question bank: runner, fixtures and parallelism
- **Type:** interview · **Length:** 7 min
- **Goal:** Explain how the runner schedules tests and how fixtures give each test what it needs.
- **Why:** Mid-level interviews probe here: "use() was not explained" is a real complaint about other courses, and a real gap in candidates.
- **Real example:** The Orderly framework's worker-scoped workspace fixture and its setup project for login.
- **Analogy:** A restaurant kitchen: stations work in parallel, and each cook is handed prepared ingredients.
- **Demo:** none
- **Interview questions:** 1) What is a fixture, and what do test scope and worker scope mean? (15.1, 15.5) 2) What happens to a worker after a test fails, and what does that mean for `beforeAll`? (18.3, 30.10) 3) What does `fullyParallel` change? (17.3) 4) Two tests share one resource: how do you stop them clashing without serial mode? (17.5) 5) What are projects and `dependencies`? (16.1, 16.6) 6) Why a setup project and not `globalSetup` for login? (20.2) 7) How does `storageState` reuse a login? (20.1) 8) What retry settings exist, and when does a test count as flaky? (18.3, 18.4) 9) How do tags, `--grep` and `-G` select tests? (14.3) 10) What do `test.skip`, `test.fixme`, `test.fail` and `test.slow` each mean? (14.2) 11) How does `webServer` know the app is ready? (13.5) 12) What do `--last-failed` and `--only-changed` do? (38.3)
- **Sketchboard:** 1) A kitchen with four stations working at once, a runner handing trays of prepared ingredients to each cook.
- **Docs:** https://playwright.dev/docs/test-fixtures , https://playwright.dev/docs/test-parallel , https://playwright.dev/docs/test-projects , https://playwright.dev/docs/test-retries , https://playwright.dev/docs/auth
- **VERIFY:** Retry answers that use 1.66 features need: re-read docs for 1.66.
- **Real on screen:** One five to ten second clip per question: the worker restart in the terminal, fixture steps in UI Mode, the setup project in the config, and https://playwright.dev/docs/test-fixtures at the worker-scoped fixtures part.
- **Story beat:** The mid-level round asks how Orderly's suite runs in parallel without tests stepping on each other.

#### 54.4 Question bank: API testing
- **Type:** interview · **Length:** 7 min
- **Goal:** Answer API-testing questions with Playwright's request contexts, including negative and hybrid cases.
- **Why:** Many "UI + API" candidates can only show a GET with a status check. Depth here is rare and valued.
- **Real example:** Orderly's REST API with its OpenAPI document, 409 and 422 errors, and the audit log for hybrid checks.
- **Analogy:** Checking a restaurant by talking to the kitchen directly, not only by tasting what reaches the table.
- **Demo:** none
- **Interview questions:** 1) How does an API test run differently from a UI test in Playwright? (30.8) 2) How do you log in through the API and reuse that in the browser? (20.4, 29.3) 3) How do you check a response against the OpenAPI document? (28.4) 4) Which negative cases do you write for a create endpoint? (28.2) 5) How do you test optimistic locking with `If-Match`? (28.3) 6) What changed in how `params` are applied in 1.65? (27.2) 7) How do you type a response body? (27.3) 8) Mock or real backend: when each, and with which calls? (21.9) 9) What can a route handler not override? (21.6) 10) How do you mock one GraphQL operation? (29.4) 11) What is a hybrid test and why use one? (29.1, 29.2)
- **Sketchboard:** 1) A restaurant cut in half: dining room in front, kitchen behind, an inspector at the kitchen door.
- **Docs:** https://playwright.dev/docs/api-testing , https://playwright.dev/docs/mock , https://playwright.dev/docs/network , research/03 section 7.1
- **Real on screen:** One five to ten second clip per question: Orderly /api/docs, a 409 and a 422 response in the trace Network tab, the hybrid test's trace, and https://playwright.dev/docs/api-testing.
- **Story beat:** The API round asks for depth, and the contract tests from the buggy-release project provide it.

#### 54.5 Question bank: architecture and framework design
- **Type:** interview · **Length:** 7 min
- **Goal:** Explain how a test run works end to end and defend the design of your framework layer by layer.
- **Why:** Senior interviews are won here. No competing course has an architecture section, so few candidates can draw the picture.
- **Real example:** One traced Orderly run, and the framework's layers: config, API clients, page and component objects, flows, fixtures, data builders, custom matchers, reporters, lint rules.
- **Analogy:** An architect who can explain both the plumbing and why the kitchen is next to the dining room.
- **Demo:** none
- **Interview questions:** 1) What happens, step by step, when you run `npx playwright test`? (30.1, 30.2) 2) How do the runner, workers, browser and contexts relate? (30.3, 30.5) 3) How does Playwright talk to the browser? (30.6) 4) Draw your framework's layers and say what each must not do. (32.2) 5) Fixtures or base classes: which and why? (32.5, 33.8) 6) Why did page objects with field initialisers break in 1.65, and what is the fix? (4.6, 33.6) 7) What is your test data strategy for parallel runs? (33.9, 33.10) 8) How do you run one suite against several environments? (16.7, 33.1) 9) Does Playwright type-check your tests? How do you enforce it? (4.8, 35.1) 10) How do you enforce architecture rules, not just document them? (35.2) 11) When do you write a custom matcher? (10.9, 33.11)
- **Sketchboard:** 1) A building cross-section with floors in plain words from "settings" at the bottom to "tests" at the top, arrows pointing down only.
- **Docs:** https://playwright.dev/docs/pom , https://playwright.dev/docs/test-fixtures , https://playwright.dev/docs/test-typescript , research/02 (gaps table)
- **VERIFY:** Layer names must match the framework part.
- **Real on screen:** One five to ten second clip per question: the Mermaid component and sequence diagrams from Parts 6 and 7 beside their files in the IDE, the `DEBUG=pw:api` log, and https://playwright.dev/docs/pom.
- **Story beat:** The senior round asks the engineer to draw Orderly's framework layer by layer and defend it.

#### 54.6 Question bank: CI, flaky tests and debugging
- **Type:** interview · **Length:** 7 min
- **Goal:** Answer pipeline and flakiness questions with the current documented practice.
- **Why:** Common advice here is out of date: caching browsers, `timeout-minutes`, `trace: 'on'` everywhere. Knowing what the docs say now marks a careful engineer.
- **Real example:** The course's sharded GitHub Actions pipeline with merged reports and a red build fixed from its trace.
- **Analogy:** A pit crew: speed matters, and so does knowing exactly why the car stopped.
- **Demo:** none
- **Interview questions:** 1) How do sharding, the blob reporter and `merge-reports` fit together? (37.3, 37.4) 2) Why do the docs advise against caching browser binaries? (36.6) 3) `globalTimeout` or `timeout-minutes`: which and why? (36.8) 4) Why `if: ${{ !cancelled() }}` on the report upload? (36.2, 36.4) 5) Which trace mode on CI, and why not `trace: 'on'`? (31.2) 6) Which reporter is the default locally and on CI? (40.1) 7) A test fails once in twenty runs: what do you do? (18.7, 38.4) 8) How do you sort a failure into app bug, test bug, flaky or environment? (38.1, 50.5) 9) Do retries hide problems? What is your policy? (18.5, 38.4) 10) What is `--only-changed` good for, and what is its limit? (38.3) 11) What happens when a sharded run matches no tests? (37.3) 12) How many workers on CI, and why? (37.5)
- **Sketchboard:** 1) A pit crew around a stopped car, one member reading a clipboard of what happened on the last lap.
- **Docs:** https://playwright.dev/docs/ci , https://playwright.dev/docs/test-sharding , https://playwright.dev/docs/test-reporters , https://playwright.dev/docs/trace-viewer , research/01 section 7.0
- **Real on screen:** One five to ten second clip per question: the four shard jobs and merged report on the Actions page, the globalTimeout run, a CI trace, the flaky label, and https://playwright.dev/docs/test-sharding.
- **Story beat:** The pipeline round asks about Orderly's sharded CI, and current documented practice wins the answer.

#### 54.7 Question bank: AI in testing
- **Type:** interview · **Length:** 7 min
- **Goal:** Answer AI questions with specifics from Part 10: what the tools do, where they fail, how you control them.
- **Why:** Everyone claims AI experience. Specifics and honest limits are what an interviewer can verify.
- **Real example:** The Orderly sessions from Part 10: exploration, test agents, rule files, the ticket-to-PR chain.
- **Analogy:** A pilot asked about autopilot: the good answer covers when to switch it off.
- **Demo:** none
- **Interview questions:** 1) What are the main risks of AI-written tests? (46.3) 2) How does an agent see a page through Playwright MCP? (47.1, 47.3) 3) Snapshot mode or vision mode: when each? (47.3) 4) Is Playwright MCP a security boundary? What about `browser_run_code_unsafe`? (47.6) 5) Why do the docs point coding agents at `playwright-cli`? (48.1, 48.5) 6) What do planner, generator and healer each take in and produce? (49.3, 49.4, 49.5) 7) What does the healer do if it thinks the app is broken, and why is that a risk? (49.5) 8) What belongs in `AGENTS.md` or `CLAUDE.md`, and what does not? (50.2) 9) Rule file versus skill: what is the difference? (50.3) 10) How do you keep AI-written code at the same quality bar? (51.4) 11) What must a human still decide? (51.6, 52.3) 12) How do you control agent cost? (51.7)
- **Sketchboard:** 1) A cockpit with an autopilot switch and a pilot's hand resting next to it.
- **Docs:** https://playwright.dev/docs/getting-started-mcp , https://playwright.dev/docs/getting-started-cli , https://playwright.dev/docs/test-agents
- **Real on screen:** One five to ten second clip per question from the real Part 10 sessions: the MCP snapshot, a planner plan, the healer skip, the handbook and the usage table, with https://playwright.dev/docs/test-agents shown once.
- **Story beat:** The AI round asks what Orderly's agents did during the buggy release and where they failed.

#### 54.8 Live-coding practice and how to talk about your framework
- **Type:** interview · **Length:** 7 min
- **Goal:** Follow a method for a timed live-coding task and give a structured two-minute tour of your framework.
- **Why:** Live coding is failed through silence and panic more than through missing knowledge. A fixed routine (restate, plan aloud, smallest passing test, then improve) and a rehearsed framework story remove both.
- **Real example:** Four practice tasks on Orderly, each with a time limit, plus the capstone repository as the framework to describe.
- **Analogy:** A cooking exam: the judges watch how you work the kitchen, not only the plate.
- **Demo:** none
- **Interview questions:** 1) Live task: test that sorting the customers table by name works. (7.8) 2) Live task: this test has a fixed wait and fails sometimes; fix it. (9.5, 18.7) 3) Live task: write an API test for creating an order, with one 422 case. (28.2) 4) Live task: mock the exchange-rate widget's response and assert the page. (21.3) 5) Walk me through your framework in two minutes. (53.4) 6) Why did you design it this way, and what would you change? (32.2, 53.4) 7) Tell me about a defect your suite caught. (53.5) 8) How do you use AI in your work, and how do you check its output? (51.6, 51.8) 9) How would you bring a new team member into this framework? (50.5 `map-framework`)
- **Sketchboard:** 1) A cook at a station with a timer, two judges with clipboards. 2) Four steps as stepping stones across a stream: restate, plan, small pass, improve.
- **Docs:** research/03 section 7.2 , https://playwright.dev/docs/best-practices
- **VERIFY:** Practice tasks must use pages and endpoints that exist in the built app.
- **Real on screen:** Real timed practice on Orderly in the IDE and the headed browser, starting with sorting /customers by name, then the reference capstone repository on GitHub for the framework tour, with https://playwright.dev/docs/best-practices shown once.
- **Story beat:** The final interview asks for live coding on Orderly and a two-minute tour of the buggy-release project.
