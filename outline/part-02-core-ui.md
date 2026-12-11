## Part 2: Core UI automation

### Section 7: Locators  (12 lectures, about 70 min)
This section teaches how to find elements the way a user finds them, and why that keeps tests stable. By the end the learner can locate any element on the Orderly customers table, forms and web components without a single brittle selector, and can explain each choice.

#### 7.1 What a locator really is
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain that a locator is a description of how to find an element, re-resolved on every use.
- **Why:** Older tools hand you a reference to one element, and it goes stale when the page re-renders. A locator looks again every time, so there are no stale references, and it brings auto-waiting and retry-ability with it.
- **Real example:** The Orderly customers table re-renders after a sort; the same locator still finds the "Edit" button of the right row.
- **Analogy:** A locator is a street address, not a photo of the house: you follow it fresh each time you visit.
- **Demo:** none
- **Interview questions:** 1) What is the difference between a locator and an element handle? 2) Why do Playwright locators not go stale? 3) When does a locator actually search the page?
- **Sketchboard:** 1) A person holding an address card walking to a street where houses get rebuilt, always arriving at the right door. 2) Two boxes: "photo of the element (can go stale)" versus "description of the element (looked up each time)".
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/handles
- **Real on screen:** Orderly /customers in Chrome with DevTools Elements open on the Edit button of one row, re-selected after a column sort re-renders the table. Then https://playwright.dev/docs/locators at its opening explanation of locators, and https://playwright.dev/docs/handles at the note on why handles are discouraged.
- **Story beat:** On the first bug hunt, the customers table re-sorts under your test, and the viewer learns why an address beats a photo of the row.

#### 7.2 `getByRole` first, and why
- **Type:** demo · **Length:** 6 min
- **Goal:** Locate buttons, links, headings and form controls with `page.getByRole()` and its `name` option.
- **Why:** The docs make role locators the first priority because they match how users and assistive technology see the page. The tempting CSS class breaks on every restyle and says nothing about what the user sees.
- **Real example:** Sign in to Orderly with `getByRole('button', { name: 'Sign in' })`, then a `name` regex such as `{ name: /submit/i }` on the order form.
- **Analogy:** You ask a shop assistant for "the checkout button", not for "the third grey thing in the second div".
- **Demo:** Browser: Orderly login and customers page · IDE: a spec using `getByRole` with string and regex names · Run: UI mode, hovering the action to see the highlighted element.
- **Interview questions:** 1) Why does Playwright recommend `getByRole` first? 2) What does the `name` option match against? 3) Since 1.65, why might hidden text no longer count in an accessible name?
- **Sketchboard:** 1) A page drawn as labelled boxes "button", "link", "heading", "textbox" with a pointer picking "button named Sign in". 2) A ladder of locator choices with "role" on the top rung.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/release-notes (1.65 accessible-name change)
- **Real on screen:** Orderly /login with DevTools Elements on the Sign in button and the Accessibility pane showing role button and its name. Then https://playwright.dev/docs/locators at the role locator section, and the UI mode run of the spec, hovering an action to highlight the button.
- **Story beat:** The bug hunt starts at the Orderly sign-in screen, and the first locator the viewer writes is the one a customer would describe aloud.

#### 7.3 The other built-in locators: text, label, placeholder, alt text, title
- **Type:** demo · **Length:** 6 min
- **Goal:** Choose between `getByText`, `getByLabel`, `getByPlaceholder`, `getByAltText` and `getByTitle` for the element in front of you.
- **Why:** Each one maps to something a user can perceive. The docs say: text locators for non-interactive elements, role locators for interactive ones, `getByLabel` for form fields, `getByPlaceholder` only when there is no label.
- **Real example:** Orderly create-customer form (labels, one placeholder-only search box), the avatar image preview (`getByAltText`), an icon with a `title`, and a "Welcome" message found with `getByText` and `{ exact: true }`.
- **Analogy:** Finding a person at a party by name badge, by what they are saying, or by their photo, whichever is clearest.
- **Demo:** Browser: Orderly forms and customer detail page · IDE: one spec with all five locators, including `exact` and a regex · Run: UI mode.
- **Interview questions:** 1) When would you use `getByText` rather than `getByRole`? 2) What does `exact: true` change, and what is always normalized? 3) When is `getByPlaceholder` the right choice?
- **Sketchboard:** 1) A form drawn with arrows from "label", "placeholder", "picture description", "tooltip title" and "visible text" to the matching locator name in plain words.
- **Docs:** https://playwright.dev/docs/locators
- **Real on screen:** Orderly /playground/locators with DevTools Elements selecting, in turn, a labelled field, the placeholder-only box, the image with alt text and the titled element, the Accessibility pane showing each name. Then https://playwright.dev/docs/locators at the sections on text, label, placeholder, alt text and title, and the UI mode run.
- **Story beat:** Hunting through the playground, the viewer finds each tricky widget by whatever a customer can actually see or read on it.

#### 7.4 `getByTestId` and `testIdAttribute`
- **Type:** demo · **Length:** 5 min
- **Goal:** Use `getByTestId()` as the fallback and change the attribute it reads with `testIdAttribute`.
- **Why:** Some elements have no good role or text (icons, canvases, repeated widgets). A test id is an explicit contract with developers, but it is invisible to users, so it comes after user-facing locators and not first.
- **Real example:** Orderly puts `data-testid` on some elements only. We use it where the page has no usable role, then show the config option `use: { testIdAttribute: ... }` for a team with a different attribute name.
- **Analogy:** A serial number sticker under a chair: nobody sits on it, but it identifies the chair when nothing else does.
- **Demo:** Browser: an Orderly widget with a test id · IDE: spec plus the `testIdAttribute` line in the config · Run: terminal run, then UI mode.
- **Interview questions:** 1) Which attribute does `getByTestId` read by default? 2) How do you change it for the whole project? 3) Why is a test id not your first choice?
- **Sketchboard:** 1) A chair with a small sticker underneath, and a person reading the sticker only after failing to describe the chair. 2) Ladder from 7.2 with "test id" on a lower rung.
- **Docs:** https://playwright.dev/docs/locators
- **VERIFY:** Which Orderly elements carry `data-testid` (app not built yet); do not invent ids.
- **Real on screen:** Orderly /playground/locators with DevTools Elements on one of the three product cards that carry a data-testid attribute, beside a card that has none. Then https://playwright.dev/docs/locators at the test id section and its note on changing the attribute, and the terminal run followed by UI mode.
- **Story beat:** Some playground cards have no name a customer could say, so the bug hunter asks the Orderly developers for a labelled contract instead.

#### 7.5 Filtering locators with `filter`
- **Type:** demo · **Length:** 6 min
- **Goal:** Narrow a set of elements with `locator.filter()` using `hasText`, `hasNotText`, `has`, `hasNot` and `visible`.
- **Why:** Real pages repeat the same button in every row. Filtering says "the row that contains this" in words a reader understands, instead of counting positions that change when data changes.
- **Real example:** On the Orderly customers table, find the row for one seeded customer with `filter({ hasText })`, the rows without a status with `hasNotText`, and the row that contains a specific button with `has`. Show the documented mistake: the inner `has` locator is matched relative to the outer one, not the page.
- **Analogy:** Sorting a pile of envelopes: keep the ones addressed to Anna, drop the ones marked "paid".
- **Demo:** Browser: customers table · IDE: spec building the filters one by one, plus `filter({ visible: false })` · Run: UI mode, watching the highlight shrink.
- **Interview questions:** 1) What is the difference between `hasText` and `has`? 2) What is the inner locator of `has` relative to? 3) How do you match only invisible elements?
- **Sketchboard:** 1) A funnel: many rows go in, labelled filters "has this text", "does not have this text", "contains this button", one row comes out.
- **Docs:** https://playwright.dev/docs/locators
- **Real on screen:** Orderly /customers with DevTools Elements on one table row, its cells and its row buttons expanded in the tree. Then https://playwright.dev/docs/locators at the filtering section, including the note that the inner locator is relative to the outer one, and UI mode showing the highlight shrink to one row.
- **Story beat:** Sixty customers share identical buttons, so the bug hunter learns to say which customer row is meant, the way support staff would.

#### 7.6 Chaining, `locator.within()`, `and`, `or`
- **Type:** demo · **Length:** 6 min
- **Goal:** Combine locators by chaining, with `locator.within(parent)`, `locator.and()` and `locator.or()`.
- **Why:** Scoping a search to a region is the honest way to make a locator unique. Operators let you say "this button, within that dialog" or "either of these two" without writing a long selector.
- **Real example:** In Orderly, the "Save" button inside the edit-customer modal (chain, then the same with `within`), an element that is both a button and has a given title (`and`), and "either the new-customer dialog or the upgrade notice appears" (`or`).
- **Analogy:** Giving directions: "in the kitchen, the top drawer", not "drawer number 14 in the house".
- **Demo:** Browser: Orderly modal over the customers page · IDE: the three operators side by side · Run: UI mode.
- **Interview questions:** 1) How do you scope a locator to a part of the page? 2) What does `locator.or()` match, and why can it need care with strictness? 3) What does `locator.within(parent)` express?
- **Sketchboard:** 1) A house floor plan: room box, drawer box inside it, arrow "search only here". 2) Two overlapping circles for "and", two side-by-side circles for "or".
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/release-notes (1.64 `locator.within`)
- **Real on screen:** Orderly /customers with the edit modal open and DevTools Elements on the dialog node and its Save button, the Accessibility pane showing dialog role and name. Then https://playwright.dev/docs/locators at the chaining and the and/or operator sections, and the 1.64 entry on https://playwright.dev/docs/release-notes, then UI mode.
- **Story beat:** An Orderly modal floats over the customers table, and the bug hunter scopes every search to the room it belongs in.

#### 7.7 Strictness, and why `first()` and `nth()` are the wrong fix
- **Type:** demo · **Length:** 6 min
- **Goal:** Read a strict mode violation and fix it by making the locator specific.
- **Why:** A single-element action throws when more than one element matches, so the test never clicks the wrong thing silently. Adding `first()` hides the problem; the docs say `first()`, `last()` and `nth()` are not recommended for opting out of strictness. Reviewers criticised another course for teaching exactly that.
- **Real example:** `getByRole('button', { name: 'Delete' })` matches every row of the customers table. We read the error, then scope by row with `filter` instead of `first()`.
- **Analogy:** A waiter who hears "the gentleman's bill" at a table of six asks which one, instead of guessing the nearest.
- **Demo:** Browser: customers table · IDE: the failing locator, the `first()` shortcut, the scoped fix · Run: real red run with the strictness error, then green.
- **Interview questions:** 1) What is strict mode in Playwright? 2) Which operations are allowed to match many elements? 3) Why is `.first()` a poor fix for a strict mode violation?
- **Sketchboard:** 1) A waiter facing six identical guests, asking "which one?". 2) Two paths: "pick the first and hope" leading to a wrong plate, "describe the guest" leading to the right one.
- **Docs:** https://playwright.dev/docs/locators · research/02-udemy-competitors.md (review complaint about `.first()`)
- **Real on screen:** Orderly /customers with DevTools Elements showing many row Delete buttons in the tree. Then the real red terminal run with the strict mode violation error listing the matches, https://playwright.dev/docs/locators at the strictness section, and the green rerun after scoping by row.
- **Story beat:** A test nearly deletes the wrong Orderly customer, and the strictness error stops it before any shop data is lost.

#### 7.8 Lists and tables: the Orderly customers table
- **Type:** demo · **Length:** 7 min
- **Goal:** Assert on whole lists and act on one row of a table.
- **Why:** Tables are where most locator mistakes happen. List assertions (`toHaveCount`, `toHaveText` with an array) check the whole list in one retried step, and row scoping survives sorting and paging. Loops with `locator.all()` are for the rare case.
- **Real example:** Orderly customers table: assert row count after a filter, assert a column's values after a server-side sort, select one row's checkbox, open that row's menu. Show when `nth()` is legitimate: "the second row after sorting" is the requirement itself.
- **Analogy:** A librarian finds a book by shelf label and title, not by counting 37 books from the left.
- **Demo:** Browser: customers table with sort, filter, pagination · IDE: spec with `toHaveCount`, `toHaveText([...])`, chained `.filter().filter()`, and one `locator.all()` loop · Run: UI mode.
- **Interview questions:** 1) How do you click a button in a specific table row? 2) How do you assert the text of every item in a list at once? 3) When is `nth()` acceptable?
- **Sketchboard:** 1) A table grid with one row highlighted by "row that contains this name", then an arrow to the button inside it.
- **Docs:** https://playwright.dev/docs/locators
- **Real on screen:** Orderly /customers with DevTools Elements on the table, a th with its aria-sort attribute and the row count text, the Accessibility pane showing the table and rows. Then https://playwright.dev/docs/locators at the lists section, and the UI mode run after sorting, filtering and paging.
- **Story beat:** The customers table is where Orderly support spends its day, so the bug hunt checks its sorting, filtering and rows properly.

#### 7.9 Shadow DOM and visible-only matching
- **Type:** demo · **Length:** 6 min
- **Goal:** Locate elements inside web components, and match only visible elements with `locator.visible()`.
- **Why:** Locators pierce open shadow roots by default, so most web components need nothing special. The limits matter: XPath does not pierce and closed shadow roots are not supported. For duplicated hidden copies, `locator.visible()` is the recommended replacement for `:visible`, though the docs prefer a more reliable unique locator.
- **Real example:** Orderly web components page: open root, nested roots, one closed root. Then a page with a hidden duplicate button, fixed with `locator.visible()`. Close with the 1.66 option `locateOnlyVisible`.
- **Analogy:** A shop with glass display cases you can reach into, and one locked safe you cannot.
- **Demo:** Browser: web components page · IDE: role locators through shadow roots, the closed-root limit, `visible()` · Run: UI mode.
- **Interview questions:** 1) Does Playwright need special syntax for shadow DOM? 2) Which two cases do not pierce? 3) How do you match only visible elements today?
- **Sketchboard:** 1) Nested glass boxes with a hand reaching through, and one solid locked box. 2) Two identical buttons, one drawn as a ghost, with a pointer choosing the solid one.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/other-locators · https://github.com/microsoft/playwright/releases/tag/v1.66.0
- **VERIFY:** re-read docs for 1.66: `testOptions.locateOnlyVisible` (behaviour of `first()`, `last()`, `nth()` and "explicit visibility filters win") is from the GitHub release only.
- **Real on screen:** Orderly /playground/shadow with DevTools Elements expanding the open shadow roots, the nested roots and the closed root marker. Then https://playwright.dev/docs/locators at the shadow DOM section and https://playwright.dev/docs/other-locators on the visibility topic, then the UI mode run through the shadow roots.
- **Story beat:** The playground's web components hide their buttons inside shadow roots, and the bug hunter reaches in without special tricks.

#### 7.10 CSS, XPath and legacy selectors: recognize them, do not write them
- **Type:** demo · **Length:** 6 min
- **Goal:** Read old selector forms in an inherited suite and rewrite them as recommended locators.
- **Why:** The docs say CSS and XPath are not recommended because they tie tests to page structure. You will still meet them in existing code, so you must recognize them. Several forms carry warnings, layout selectors are deprecated, and `_react`, `_vue` and `:light` were removed in 1.58.
- **Real example:** An "inherited" Orderly spec using `page.locator()` with a long CSS chain, an XPath, `text=`, `>>` chaining, `:has-text()`, `:nth-match()` and `:right-of()`. We translate each to `getByRole`, `filter` and chaining, and keep one justified CSS locator as the last resort.
- **Analogy:** Reading old handwriting: you need to understand grandma's letters, but you do not write that way yourself.
- **Demo:** Browser: Orderly customers page · IDE: legacy spec on the left, rewritten spec on the right · Run: both green, then a small markup change breaks only the legacy one.
- **Interview questions:** 1) Why are CSS and XPath locators discouraged? 2) Which legacy selector forms might you see in old Playwright code? 3) When is a CSS locator still acceptable?
- **Sketchboard:** 1) An old handwritten letter next to a clean typed note with the same message. 2) A chain of boxes "div inside div inside div" snapping when one box moves.
- **Docs:** https://playwright.dev/docs/other-locators · https://playwright.dev/docs/locators · https://playwright.dev/docs/release-notes (1.58 removals)
- **VERIFY:** The "markup change" needs a switch in Orderly (app not built yet).
- **Real on screen:** https://playwright.dev/docs/other-locators read section by section for CSS, XPath and the legacy forms, the 1.58 removals on https://playwright.dev/docs/release-notes, then Orderly /customers with DevTools Elements showing the deep div chain a legacy CSS selector depends on, and both specs running green.
- **Story beat:** The bug hunter inherits an old Orderly spec full of brittle selectors and translates it into locators the team can read.

#### 7.11 Picking locators with the tools
- **Type:** demo · **Length:** 5 min
- **Goal:** Get a good locator from the tools, then edit it by hand.
- **Why:** Guessing locators in the editor is slow. The generator prioritizes role, text and test id locators and refines them until they are unique; the docs tip is to generate a locator and then edit it. The tool gives a start, your judgement finishes it.
- **Real example:** Pick the "Export CSV" button and a table row on Orderly with the 'Pick Locator' button in codegen, the locator playground in UI mode, and `Pick locator` in VS Code, then improve the row locator with `filter`.
- **Analogy:** A sat-nav suggests a route; you still choose the road you know is not closed.
- **Demo:** Browser: Orderly customers page with the picker overlay · IDE: pasting and editing the picked locator · Run: UI mode locator playground showing matches live.
- **Interview questions:** 1) Which tools can generate a locator for you? 2) In what order does the generator prefer locator types? 3) Why should you still review a generated locator?
- **Sketchboard:** 1) A person pointing a magnifying glass at a page element, and a speech bubble with a plain-English description coming out.
- **Docs:** https://playwright.dev/docs/codegen-intro · https://playwright.dev/docs/running-tests · https://playwright.dev/docs/getting-started-vscode
- **Real on screen:** Orderly /customers with the codegen Pick Locator overlay on the Export CSV button, the UI mode locator playground showing live matches, and Pick locator in VS Code. Then https://playwright.dev/docs/codegen-intro at the generating locators section and https://playwright.dev/docs/getting-started-vscode at its locator picking part.
- **Story beat:** Short on time during the bug hunt, the viewer lets the tools suggest locators for Orderly, then edits them with judgement.

#### 7.12 Interview corner: Locators
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer the common locator questions clearly and in the right order.
- **Why:** Locator strategy is the most asked Playwright topic. Saying the reasons out loud fixes them in memory.
- **Real example:** Each answer points back to the Orderly customers table, the modal and the web components page.
- **Analogy:** A quick quiz with flash cards after the lesson, while it is still fresh.
- **Demo:** none
- **Interview questions:** 1) What is your locator priority and why? 2) Locator versus element handle? 3) What is strictness and how do you fix a violation properly? 4) How do you target one row in a table? 5) How does Playwright treat shadow DOM? 6) Why avoid XPath and CSS chains? 7) What is `locator.visible()` for?
- **Sketchboard:** 1) A stack of question cards, top card showing a ladder icon. 2) The locator ladder again, each rung in plain words.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/other-locators · https://playwright.dev/docs/best-practices
- **Real on screen:** Short clips from the section: DevTools Accessibility pane on the Orderly Sign in button, the strict mode red run on /customers, and Elements expanding a shadow root on /playground/shadow. Docs shown briefly: https://playwright.dev/docs/locators and https://playwright.dev/docs/best-practices at its locator advice.
- **Story beat:** After a week of bug hunting at Orderly, the viewer can explain every locator choice to the next person who joins.

### Section 8: Actions  (10 lectures, about 60 min)
This section covers everything a user does with mouse, keyboard and files. By the end the learner can drive every input on the Orderly order form, the kanban board and the upload page with the right action, and knows why `force` is a warning sign.

#### 8.1 The click family and its options
- **Type:** demo · **Length:** 6 min
- **Goal:** Use `click()`, `dblclick()` and the click options `button`, `modifiers` and `position`.
- **Why:** A click in Playwright is a real pointer action that first waits for the element to be ready. Knowing the options avoids reaching for JavaScript clicks, which skip what a user would experience.
- **Real example:** On Orderly: a plain click on "New order", double-click to edit a cell, `click({ button: 'right' })` for the context menu, `click({ modifiers: ['Shift'] })` to select a range of rows, `['ControlOrMeta']` for multi-select on any OS, and `position` on a slider track.
- **Analogy:** A mouse has more than one way to press: left, right, double, and with a key held down.
- **Demo:** Browser: customers table and order form · IDE: one spec with each click variant · Run: UI mode, showing the click point in the snapshot.
- **Interview questions:** 1) How do you right-click or shift-click in Playwright? 2) Why use `ControlOrMeta` instead of `Control`? 3) What does Playwright check before it clicks?
- **Sketchboard:** 1) A hand on a mouse with four labelled arrows: "left", "right", "double", "with a key held".
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/actionability
- **Real on screen:** Orderly /playground/mouse with DevTools Elements on the double-click label and the context menu, then the customers table selection. Then https://playwright.dev/docs/input at the mouse click section, https://playwright.dev/docs/actionability for the checks, and UI mode showing the click point in the snapshot.
- **Story beat:** Orderly staff right-click, shift-click and double-click all day, so the bug hunt drives the mouse the way they do.

#### 8.2 Typing: `fill`, `pressSequentially`, `press` and shortcuts
- **Type:** demo · **Length:** 7 min
- **Goal:** Enter text with `fill()`, type key by key only when needed, and send keys and shortcuts with `press()`.
- **Why:** The docs say most of the time you should input text with `locator.fill()`; type characters only when the page has special keyboard handling. `locator.type()` is deprecated, so we name it once and never use it.
- **Real example:** Orderly order form: `fill` for text, number, native date (`'2020-02-02'` format) and time inputs; `pressSequentially` with `delay` for the autocomplete that reacts to each key; `press('Enter')`, `press('Control+ArrowRight')` and an Orderly keyboard shortcut.
- **Analogy:** Pasting a full address into a form versus typing letter by letter because the form suggests as you type.
- **Demo:** Browser: order form with autocomplete · IDE: `fill` first, then the case where only `pressSequentially` triggers suggestions · Run: UI mode.
- **Interview questions:** 1) `fill` versus `pressSequentially`: when do you use each? 2) What replaced `locator.type()`? 3) How do you press a key combination?
- **Sketchboard:** 1) Two hands: one dropping a whole word into a box, one tapping single letter tiles into a box that shows suggestions. 2) A keyboard with two keys lit and a plus sign between them.
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/api/class-locator (Deprecated section)
- **VERIFY:** Orderly's shortcut keys are not defined yet; read the deprecation text for `locator.type` on the API page before scripting.
- **Real on screen:** Orderly /orders/new with DevTools Elements on the customer autocomplete input and the listbox it fills, the Network panel showing the search request per keystroke. Then https://playwright.dev/docs/input at the text input and keys sections, and the deprecation entry on https://playwright.dev/docs/api/class-locator.
- **Story beat:** A customer complained that the order form's autocomplete misbehaves, so the bug hunter types into it like a person, one key at a time.

#### 8.3 Checkboxes, radios and `setChecked`
- **Type:** demo · **Length:** 5 min
- **Goal:** Tick, untick and assert checkboxes, radios and switches.
- **Why:** `check()` states the result you want ("be checked"), where a `click()` only toggles and can leave the wrong state when the box was already ticked. `setChecked()` takes the wanted state as a value, which suits data-driven tests.
- **Real example:** Orderly order form: a native checkbox, a radio group, and a switch built with `[role=checkbox]`; row selection in the customers table; then `expect(locator).toBeChecked()`.
- **Analogy:** Telling someone "make sure the light is on" instead of "flip the switch".
- **Demo:** Browser: order form · IDE: `check`, `uncheck`, `setChecked` driven by a boolean from test data · Run: UI mode.
- **Interview questions:** 1) Why prefer `check()` over `click()` for a checkbox? 2) When is `setChecked()` handy? 3) Which element kinds does `check()` work with?
- **Sketchboard:** 1) A light switch with two speech bubbles: "flip it" leading to a confused face, "make sure it is on" leading to a lit bulb.
- **Docs:** https://playwright.dev/docs/input
- **Real on screen:** Orderly /orders/new with DevTools Elements on the Gift wrap checkbox and the Priority radio group, the Properties pane showing the checked state, plus the role switch on /playground/inputs. Then https://playwright.dev/docs/input at the checkboxes and radio buttons section, and the UI mode run.
- **Story beat:** An order shipped without its gift wrap, and the bug hunter checks that Orderly's tick boxes end in the state the customer chose.

#### 8.4 `selectOption` and custom comboboxes
- **Type:** demo · **Length:** 6 min
- **Goal:** Choose options in a native select with `selectOption()` and drive a custom ARIA combobox with ordinary locators.
- **Why:** `selectOption()` works on a native `<select>` only. Many design systems build their own dropdown from divs, and the tempting move is to force `selectOption` onto it. The right way is to act like the user: open it, then click the option by role.
- **Real example:** Orderly order form: native select by value, by `{ label: 'Blue' }` style, a multi-select with an array, then the custom ARIA combobox opened and chosen with `getByRole`.
- **Analogy:** A vending machine with numbered buttons versus a market stall where you point at what you want.
- **Demo:** Browser: order form with both kinds of dropdown · IDE: `selectOption` three ways, then the combobox steps · Run: UI mode.
- **Interview questions:** 1) What can you pass to `selectOption()`? 2) How do you select several options? 3) How do you automate a dropdown that is not a `<select>`?
- **Sketchboard:** 1) A vending machine with numbered buttons next to a market stall with a pointing customer, labelled "native" and "custom".
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/locators
- **VERIFY:** Roles exposed by Orderly's custom combobox (app not built yet).
- **Real on screen:** Orderly /playground/inputs with DevTools Elements on the native select and its options, then the Country combobox on /customers with the Accessibility pane showing combobox and listbox. Then https://playwright.dev/docs/input at the select options section, and the UI mode run.
- **Story beat:** The country picker on the customers page is a homemade dropdown, and the bug hunter drives it like a customer instead of forcing it.

#### 8.5 Hover, context menus and tooltips
- **Type:** demo · **Length:** 5 min
- **Goal:** Reveal and test content that only appears on hover or right-click.
- **Why:** Hover menus and tooltips do not exist until the pointer arrives. Trying to click a hidden menu item directly, or forcing it, tests something no user can do. `hover()` moves the real pointer first.
- **Real example:** Orderly hover menu in the header, a tooltip on a truncated customer name, and the row context menu opened with `click({ button: 'right' })`; each followed by a web-first assertion on the revealed element.
- **Analogy:** A museum display that lights up only when you step close to it.
- **Demo:** Browser: Orderly header and customers table · IDE: `hover()` then assert the tooltip, then the context menu flow · Run: UI mode, stepping through the Before and After snapshots.
- **Interview questions:** 1) How do you test a tooltip? 2) Which actionability checks does `hover()` wait for? 3) Why not click a hidden menu item with `force`?
- **Sketchboard:** 1) A person stepping near a dark display case that lights up and shows a label.
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/actionability
- **Real on screen:** Orderly /playground/mouse with DevTools Elements watching the tooltip node appear on hover and on focus, and the context menu opened by right click. Then https://playwright.dev/docs/input at the hover section, https://playwright.dev/docs/actionability for which checks hover waits on, and UI mode Before and After snapshots.
- **Story beat:** Hidden menus in the playground only appear when a pointer arrives, so the bug hunter moves the pointer there first, like a customer.

#### 8.6 Drag and drop: `dragTo`, manual mouse and `locator.drop`
- **Type:** demo · **Length:** 7 min
- **Goal:** Move elements with `locator.dragTo()`, fall back to manual mouse steps, and drop external files or data with `locator.drop()`.
- **Why:** `dragTo()` covers most cases in one line. Some pages rely on `dragover` and need at least two mouse moves, so you must know the manual sequence. Dragging something from outside the page has no source element, which is what `locator.drop()` is for.
- **Real example:** Orderly kanban board (HTML5 drag and drop) with `dragTo`; the pointer-events sortable list with `hover()`, `mouse.down()`, `mouse.move()` twice, `mouse.up()`; a file dropped on the upload drop zone with `locator.drop({ files })`.
- **Analogy:** Moving a sticky note on a board: pick up, carry, let go. Sometimes you must wiggle it before the board accepts it.
- **Demo:** Browser: kanban board and drop zone · IDE: the three techniques · Run: UI mode, watching the card move.
- **Interview questions:** 1) How do you drag and drop in Playwright? 2) When does `dragTo()` fail and what do you do then? 3) How do you simulate dropping a file from the desktop?
- **Sketchboard:** 1) A hand moving a sticky note across three columns with numbered steps "press, move, move again, release".
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/release-notes (1.60 `locator.drop`, 1.57 `steps` option)
- **VERIFY:** `locator.drop()` is not on the Actions guide page; read its API reference entry (options `files`, `data`) before scripting.
- **Real on screen:** Orderly /tasks with DevTools Elements on a draggable card and the column list counts, then the pointer-only Priorities list. Then https://playwright.dev/docs/input at the drag and drop section, the 1.57 and 1.60 entries on https://playwright.dev/docs/release-notes, and UI mode watching the card move.
- **Story beat:** Orderly's warehouse team moves task cards between columns all day, and the bug hunter checks the board keeps up.

#### 8.7 File upload: `setInputFiles` and the file chooser
- **Type:** demo · **Length:** 6 min
- **Goal:** Upload one file, several files and an in-memory file, and handle an upload button that opens a file chooser.
- **Why:** A test cannot operate the operating system's file window. `setInputFiles()` sets the files on the input directly. When the input is created only on click, you wait for the `filechooser` event instead.
- **Real example:** Orderly upload page: single file by path, multiple files with an array, `[]` to clear, a `{ name, mimeType, buffer }` file to trigger the size-limit error, and the avatar button handled with `page.waitForEvent('filechooser')` then `fileChooser.setFiles()`.
- **Analogy:** Handing a document straight to the clerk instead of queuing at the reception window.
- **Demo:** Browser: upload page with preview and error · IDE: each form of `setInputFiles`, then the file chooser pattern started before the click · Run: UI mode.
- **Interview questions:** 1) How do you upload a file in Playwright? 2) How do you upload without a file on disk? 3) What if there is no `<input type="file">` until you click?
- **Sketchboard:** 1) A person handing a paper directly to a clerk, bypassing a queue at a window labelled "file window".
- **Docs:** https://playwright.dev/docs/input
- **Real on screen:** Orderly /customers/:id Files tab with DevTools Elements on the multiple file input and the drop zone, the size-limit error appearing after an oversized file. Then https://playwright.dev/docs/input at the upload files section, and the UI mode run showing the attachment list update.
- **Story beat:** Staff attach delivery notes to Orderly customers, and the bug hunter checks uploads, the size limit and the error customers would see.

#### 8.8 Scrolling and virtualized lists
- **Type:** demo · **Length:** 6 min
- **Goal:** Know when Playwright scrolls for you, and reach rows that are not in the DOM yet.
- **Why:** Actions scroll the element into view automatically, so manual scrolling is rarely needed. A virtualized list is different: row 9,000 does not exist until you scroll near it, so no locator can find it. Then you scroll the container and let a web-first assertion wait for the row.
- **Real example:** Orderly virtualized list of 10,000 rows and the infinite-scroll feed: `locator.scrollIntoViewIfNeeded()`, `page.mouse.wheel()`, and scrolling the container with `locator.evaluate()`, each followed by an assertion on the lazy content.
- **Analogy:** A long paper scroll where only the part in the window is printed; you must wind it to make the next lines appear.
- **Demo:** Browser: virtualized list and feed · IDE: an action that scrolls on its own, then the manual options · Run: UI mode.
- **Interview questions:** 1) Do you need to scroll before clicking in Playwright? 2) Why can a locator fail on a virtualized list? 3) Which manual scrolling options exist?
- **Sketchboard:** 1) A long scroll behind a small window; only the rows in the window are drawn solid, the rest are dotted outlines.
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/release-notes (1.62 `scroll` action option)
- **VERIFY:** If the `scroll: 'auto' | 'none'` action option is shown, read its API reference entry first (not on the guide page).
- **Real on screen:** Orderly /playground/waiting with DevTools Elements on the virtualized list showing only a few dozen row nodes out of ten thousand, then new nodes appearing as the infinite feed loads. Then https://playwright.dev/docs/input at the scrolling section, and the UI mode run.
- **Story beat:** The playground's ten-thousand-row list only draws what is on screen, and the bug hunter learns why a far row cannot be found yet.

#### 8.9 `focus`, `blur`, `dispatchEvent` and the `force` option
- **Type:** demo · **Length:** 6 min
- **Goal:** Use `focus()`, `blur()` and `dispatchEvent()` on purpose, and explain why `force` is a smell.
- **Why:** These bypass what a real user goes through: `focus`, `blur` and `dispatchEvent` run no actionability checks, and `force` disables the non-essential ones such as receives-events. A forced click on a button covered by an overlay passes in the test and fails for the customer.
- **Real example:** Orderly form validation that fires on blur (legitimate `blur()`); then a button hidden behind the cookie banner: `click({ force: true })` goes green while the user is blocked, and the honest fix is to dismiss the banner.
- **Analogy:** Reaching through a closed shop window to grab the goods: you got them, but no customer could.
- **Demo:** Browser: form with inline errors, page with cookie banner · IDE: `blur()` for validation, then force versus the proper fix · Run: real failing run with the receives-events log, then green.
- **Interview questions:** 1) What does `force: true` do? 2) When is `dispatchEvent('click')` different from `click()`? 3) Name a legitimate use of `blur()`.
- **Sketchboard:** 1) A glass pane between a hand and a button, one hand breaking through, another sliding the pane aside. 2) A warning triangle next to the word "force".
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/actionability
- **Real on screen:** Orderly /playground/waiting with DevTools Elements on the overlay that covers the button for two seconds, then the real red run whose log names the receives-events check. Then https://playwright.dev/docs/actionability at the receives events and force sections, and https://playwright.dev/docs/input at the focus section.
- **Story beat:** A forced click went green while a real Orderly customer was blocked, and the bug hunter learns to fix the page instead.

#### 8.10 Interview corner: Actions
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain each action and the reason behind the recommended choice.
- **Why:** Interviewers ask "how do you..." for uploads, dropdowns and drag and drop. A short, reasoned answer beats a list of method names.
- **Real example:** Answers refer to the Orderly order form, kanban board and upload page.
- **Analogy:** Rehearsing the steps of a recipe out loud before cooking for guests.
- **Demo:** none
- **Interview questions:** 1) `fill` versus `pressSequentially`? 2) Why is `locator.type()` not used? 3) `check()` versus `click()`? 4) How do you handle a custom dropdown? 5) How do you upload files, with and without an input? 6) How do you drag and drop when `dragTo()` is not enough? 7) Why is `force: true` a smell?
- **Sketchboard:** 1) Question cards fanned out, each with one icon: mouse, keyboard, tick box, paper clip, moving note.
- **Docs:** https://playwright.dev/docs/input · https://playwright.dev/docs/actionability
- **Real on screen:** Short clips from the section: the order form autocomplete on /orders/new, a task card dragged on /tasks, the Files tab upload on a customer detail page, and the overlay failure on /playground/waiting. Docs shown briefly: https://playwright.dev/docs/input and https://playwright.dev/docs/actionability.
- **Story beat:** The bug hunter now drives every Orderly input a customer touches and can explain each choice to the team.

### Section 9: Auto-waiting and actionability  (6 lectures, about 35 min)
This section explains what Playwright waits for before every action, so the learner stops adding sleeps. By the end the learner can read a timeout error, name the failed check, and make the Orderly slow dashboard tests pass without a single fixed wait.

#### 9.1 The six actionability checks
- **Type:** concept · **Length:** 6 min
- **Goal:** Name the six checks and say what each one means.
- **Why:** Flaky tests mostly come from acting too early. Playwright waits until the element is Visible, Stable, Receives Events, Enabled, Editable and Not Inert, so you do not write those waits yourself. Not Inert arrived in 1.65; older material lists five.
- **Real example:** An Orderly "Save" button that slides in, is disabled while saving, and sits under a toast for a moment: one click passes through each check.
- **Analogy:** A careful driver at a junction: sees the road, waits for the car to stop rolling, checks nothing blocks the way, checks the light is green.
- **Demo:** none
- **Interview questions:** 1) What are the actionability checks? 2) Is an element with `opacity:0` visible to Playwright? 3) What does "stable" mean exactly? 4) What is the Not Inert check?
- **Sketchboard:** 1) Six gates in a row with plain labels "can be seen", "stopped moving", "nothing in the way", "switched on", "can be typed in", "not frozen". 2) A button under a sliding toast with a "wait" hand.
- **3D scene (Three.js):** A ball labelled "click" rolls along a track through six check gates, among them "visible", "stable" and "enabled", and each gate glows green before the ball may pass.
- **Docs:** https://playwright.dev/docs/actionability · https://playwright.dev/docs/release-notes (1.65)
- **Real on screen:** Orderly /playground/waiting with DevTools Elements on the button that becomes enabled after three seconds, watching its disabled attribute disappear, and on the moving element while it settles. Then https://playwright.dev/docs/actionability at the table of checks, including Not Inert, and the 1.65 entry on https://playwright.dev/docs/release-notes.
- **Story beat:** The bug hunter finds Orderly's first flaky test acted too early, and learns what Playwright already waits for.

#### 9.2 Which action waits for what, and reading a timeout
- **Type:** demo · **Length:** 6 min
- **Goal:** Use the per-action table to predict behaviour and read the log of a failed action.
- **Why:** Not every action runs every check: `click` runs five, `hover` and `dragTo` three, `fill` four, and `press`, `focus`, `setInputFiles` none. Knowing this explains why one action waits and another does not, and the log tells you which check never passed.
- **Real example:** Orderly: a click blocked by a disappearing toast (waits, then passes), a `fill` on a read-only field (fails on Editable with `TimeoutError`), and a click on a control inside a region marked `inert`.
- **Analogy:** Different doors need different keys: the front door needs all of them, the garden gate only one.
- **Demo:** Browser: Orderly form and toasts · IDE: three short tests · Run: `--debug` to see the Inspector's actionability logs, then the failed run's call log.
- **Interview questions:** 1) Which checks does `fill()` run that `click()` does not? 2) Which actions run no checks? 3) How do you find out why an action timed out?
- **Sketchboard:** 1) A grid of actions against six tick columns drawn as doors with different numbers of locks.
- **3D scene (Three.js):** On a timeline an action block stretches while a countdown ring shrinks above it. When the ring empties the block turns red and a flag labelled "timeout" rises at that moment.
- **Docs:** https://playwright.dev/docs/actionability · https://playwright.dev/docs/debug
- **VERIFY:** Whether Orderly will have an `inert` region to demonstrate on (app not built yet).
- **Real on screen:** The Playwright Inspector opened by the debug flag, its log listing the actionability checks while a click on Orderly waits behind a toast. Then the failed run's call log in the terminal, and https://playwright.dev/docs/actionability at the per-action table, with https://playwright.dev/docs/debug at the Inspector section.
- **Story beat:** An Orderly test timed out with a log nobody had read, and the bug hunter reads which check never passed.

#### 9.3 No "wait for page load": navigation, `waitForURL` and hydration
- **Type:** demo · **Length:** 6 min
- **Goal:** Navigate without load waits, wait for a URL change with `page.waitForURL()`, and recognize a hydration problem.
- **Why:** `page.goto()` already waits for the `load` event, and every action waits for its own element, so a general "page is loaded" wait adds nothing. The docs teach one explicit navigation wait, `waitForURL`. When clicks do nothing on a fresh page, the usual cause is poor hydration, and the right fix is in the app: keep controls disabled until hydration completes.
- **Real example:** Orderly login redirects to the dashboard: assert with `waitForURL` and `toHaveURL`. Then a page whose button ignores an early click.
- **Analogy:** You do not wait for the whole supermarket to be restocked; you wait for the shelf you need.
- **Demo:** Browser: login flow, then DevTools "Slow 3G" to show hydration · IDE: test with no load waits · Run: UI mode timeline.
- **Interview questions:** 1) Why is there no "wait for page load" step in Playwright tests? 2) What does `page.goto()` wait for? 3) What is a hydration bug and who should fix it?
- **Sketchboard:** 1) A shopper waiting at one shelf while the rest of the shop is still being stocked. 2) A button drawn as a cardboard cut-out before the real one is plugged in.
- **3D scene (Three.js):** A page block builds up floor by floor along a timeline, the floors labelled "address changed", "content shown" and "ready to use", and a marker waits at "ready to use" instead of a fixed point.
- **Docs:** https://playwright.dev/docs/navigations
- **VERIFY:** Orderly needs a page with slow hydration for this demo; not in the app checklist yet.
- **Real on screen:** Orderly /login redirecting to /dashboard with the DevTools Network panel recording and Slow 3G throttling selected, showing the document and its scripts arriving. Then https://playwright.dev/docs/navigations at the waiting for navigation section, and the UI mode timeline of the test with no load waits.
- **Story beat:** Orderly feels slow on a weak connection, and the bug hunter waits for the right page instead of a fixed pause.

#### 9.4 Waiting for the network: `waitForResponse` started before the action
- **Type:** demo · **Length:** 6 min
- **Goal:** Wait for a specific response correctly: start waiting, act, then await.
- **Why:** If you click first and then start waiting, a fast response has already gone and the test hangs. Creating the promise before the action and awaiting it after removes the race. Often a web-first assertion on the UI is enough and you need no network wait at all.
- **Real example:** Orderly slow dashboard: the 5-second report. First assert on the visible result; then `page.waitForResponse()` with a glob, a regex and a predicate when the test needs the response itself.
- **Analogy:** Stand at the door before you ring for the courier; if you ring first and then walk to the door, he may have left.
- **Demo:** Browser: slow dashboard with skeletons and spinner · IDE: the wrong order, then the right order · Run: real hang and timeout, then green in UI mode with the Network tab.
- **Interview questions:** 1) What is the correct pattern for `waitForResponse`? 2) Why must the wait start before the click? 3) When should you assert on the UI instead of the network?
- **Sketchboard:** 1) Two timelines: "ring, then go to the door" missing the courier, "stand at the door, then ring" catching the parcel.
- **3D scene (Three.js):** Two timelines side by side. In one a listener arrives after the reply packet has passed and misses it. In the other a listener labelled "waiting" is placed first and catches the packet labelled "reply".
- **Docs:** https://playwright.dev/docs/network · https://playwright.dev/docs/events
- **VERIFY:** Endpoint path of the Orderly report call (not defined in the research file).
- **Real on screen:** Orderly /dashboard with the DevTools Network panel showing the slow sales report request pending for seconds while the spinner turns. Then https://playwright.dev/docs/network at the waiting for responses topic and https://playwright.dev/docs/events, then the real hanging run and the green UI mode run with its Network tab.
- **Story beat:** The Orderly dashboard's sales report loads slowly, and the bug hunter catches its reply without racing it.

#### 9.5 Why `waitForTimeout` is the wrong tool, and what to use
- **Type:** demo · **Length:** 6 min
- **Goal:** Replace every fixed sleep with a condition-based wait.
- **Why:** `page.waitForTimeout` sits in the Deprecated section of the Page API. A fixed sleep is either too short (flaky on a slow CI machine) or too long (slow every run), and it never says what it was waiting for. Web-first assertions, `waitForURL`, `waitForResponse` and `expect.poll` wait for the thing itself.
- **Real example:** Orderly slow dashboard: a test full of sleeps for the spinner, the polling status badge and the optimistic update. We remove each sleep, use the `x-orderly-delay` switch to make the API slower, and the test still passes.
- **Analogy:** Boiling an egg by watching the timer versus cooking pasta by tasting it: one guesses, one checks.
- **Demo:** Browser: slow dashboard · IDE: sleep version, then condition version · Run: both under added delay; the sleep version fails for real, timings compared in the report.
- **Interview questions:** 1) Why are hard waits bad? 2) What do you use instead of `waitForTimeout`? 3) How do you wait for a value that changes by polling?
- **Sketchboard:** 1) Person A staring at a wall clock, person B looking at the pot. 2) A bar chart of "time wasted" versus "time needed" in plain blocks.
- **3D scene (Three.js):** Two bars race. A fixed bar labelled "sleep" always runs its full length, sometimes too short and red. A bar labelled "wait for condition" ends the instant a light labelled "ready" turns on.
- **Docs:** https://playwright.dev/docs/api/class-page (Deprecated section) · https://playwright.dev/docs/actionability · https://playwright.dev/docs/test-assertions
- **VERIFY:** Read the exact wording under `page.waitForTimeout` on the API page (research lists it as Deprecated; the text was not captured).
- **Real on screen:** The Deprecated section of https://playwright.dev/docs/api/class-page with its waitForTimeout entry, then Orderly /dashboard with the DevTools Network panel showing slowed API calls, and the HTML report comparing the failing sleep version with the passing condition version under added delay.
- **Story beat:** Orderly's suite was full of sleeps that broke on slow days, and the bug hunter deletes every one of them.

#### 9.6 Interview corner: Auto-waiting and actionability
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain auto-waiting clearly enough to convince a team to delete its sleeps.
- **Why:** "How does Playwright handle waits?" is asked in nearly every interview, and vague answers lose the room.
- **Real example:** Answers use the Orderly slow dashboard and the toast that covers a button.
- **Analogy:** Explaining to a new driver why you look before you turn, not just that you do.
- **Demo:** none
- **Interview questions:** 1) What is auto-waiting? 2) Name the six actionability checks. 3) Which actions skip the checks? 4) Why no page-load wait? 5) What is the right `waitForResponse` pattern? 6) Why avoid `waitForTimeout`? 7) Does the test runner have a default action timeout?
- **Sketchboard:** 1) Question cards with a clock crossed out on the top card. 2) The six gates from 9.1 as a memory aid.
- **Docs:** https://playwright.dev/docs/actionability · https://playwright.dev/docs/navigations · https://playwright.dev/docs/test-timeouts
- **Real on screen:** Short clips from the section: the button enabling on /playground/waiting in DevTools Elements, the Inspector actionability log, and the slow report request in the Network panel on /dashboard. Docs shown briefly: https://playwright.dev/docs/actionability and https://playwright.dev/docs/test-timeouts at the defaults table.
- **Story beat:** The bug hunter can now convince the Orderly team to stop sleeping in tests and explain exactly why.

### Section 10: Assertions  (10 lectures, about 56 min)
This section shows how to check results so that tests are both strict and stable. By the end the learner can pick the right assertion for any state on Orderly, knows which ones retry, and can write a first custom matcher.

#### 10.1 Web-first assertions: retrying versus non-retrying
- **Type:** concept · **Length:** 5 min
- **Goal:** Tell an auto-retrying assertion from a non-retrying one and know when each fits.
- **Why:** A web page settles over time. Async matchers on a locator, page or response retry until the condition is met or the 5 second expect timeout ends, and must be awaited. Generic matchers such as `toBe()` check a value once; the docs warn that using them on page state can lead to a flaky test.
- **Real example:** The Orderly toast "Customer saved" appears 300 ms after the click: a retrying check passes, a one-shot check sometimes fails.
- **Analogy:** Watching the oven until the cake rises versus opening the door once and declaring it flat.
- **Demo:** none
- **Interview questions:** 1) What is a web-first assertion? 2) What is the default assertion timeout and where is it set? 3) Why must retrying assertions be awaited?
- **Sketchboard:** 1) Two cooks: one watching the oven window, one glancing once and walking away. 2) Two boxes: "checks again and again until true" and "checks once".
- **3D scene (Three.js):** A check block pulses along a timeline, retrying until a page block changes to match and the check turns green. A second check fires once, misses and stays red. Labels "retrying" and "one shot".
- **Docs:** https://playwright.dev/docs/test-assertions
- **Real on screen:** Orderly /customers/new with DevTools Elements on the role status toast region, watching the Customer saved toast node appear after the click. Then https://playwright.dev/docs/test-assertions at the auto-retrying and non-retrying assertion tables, and a UI mode run showing the retrying check pass.
- **Story beat:** The Customer saved toast arrives a moment late, and the bug hunter learns why a one-glance check calls it a bug that is not there.

#### 10.2 The common locator assertions
- **Type:** demo · **Length:** 7 min
- **Goal:** Use the everyday locator assertions for visibility, text, value, count, state and attributes.
- **Why:** A specific assertion gives a specific failure message. `toHaveText` that fails shows expected and received text; a generic truthy check only says "false".
- **Real example:** Orderly order form and customers table: `toBeVisible`, `toBeHidden`, `toHaveText`, `toContainText`, `toHaveValue`, `toHaveCount`, `toBeChecked`, `toBeEnabled`, `toBeDisabled`, `toBeFocused`, `toHaveAttribute` for `aria-invalid` on a validation error, and `toHaveAccessibleName`.
- **Analogy:** A pre-flight checklist with a named item per line, not one box that says "plane OK".
- **Demo:** Browser: order form with inline errors and error summary · IDE: one test per group of assertions · Run: one real failure to read the message, then green in UI mode.
- **Interview questions:** 1) `toHaveText` versus `toContainText`? 2) How do you assert the number of rows in a table? 3) How do you assert a field shows a validation error?
- **Sketchboard:** 1) A clipboard checklist with icons: eye, text, number, tick, lock, each being ticked.
- **Docs:** https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/actionability
- **Real on screen:** Orderly /signup submitted empty, with DevTools Elements on a field carrying aria-invalid and aria-describedby and the error summary at the top, the Accessibility pane showing the name. Then https://playwright.dev/docs/test-assertions at the list of locator assertions, and a real failure message in UI mode.
- **Story beat:** Orderly's forms reject bad input, and the bug hunter checks each error message a customer would read, one named check at a time.

#### 10.3 Page assertions and `toBeOK`
- **Type:** demo · **Length:** 5 min
- **Goal:** Assert on the page URL and title, and on a response status with `toBeOK`.
- **Why:** After a click that navigates, the URL is the clearest proof of where you are, and `expect(page).toHaveURL()` retries while the navigation finishes. Comparing `page.url()` with `toBe()` reads it once and races the redirect.
- **Real example:** Orderly login lands on the dashboard: `toHaveURL` with a string and a regex, `toHaveTitle`; then a response from the health endpoint `GET /api/health` checked with `expect(response).toBeOK()`.
- **Analogy:** Checking the station sign after the train stops, not while it is still rolling in.
- **Demo:** Browser: login redirect · IDE: page assertions, then the response assertion · Run: UI mode.
- **Interview questions:** 1) How do you assert the current URL? 2) Why prefer `toHaveURL` over comparing `page.url()`? 3) What does `toBeOK()` check?
- **Sketchboard:** 1) A train arriving at a platform with a station sign; a passenger checks the sign only when the train has stopped.
- **Docs:** https://playwright.dev/docs/test-assertions
- **Real on screen:** Orderly /login redirecting to /dashboard with the DevTools Network panel showing the redirect and the address bar change, then /api/health opened in the browser. Then https://playwright.dev/docs/test-assertions at the page assertions and response assertion sections, and the UI mode run.
- **Story beat:** After sign-in Orderly sometimes landed on the wrong page, so the bug hunter checks where the customer actually ends up.

#### 10.4 Negation and the `expect(await x.isVisible())` anti-pattern
- **Type:** demo · **Length:** 6 min
- **Goal:** Assert that something is absent with `.not`, and spot the manual-assertion mistake.
- **Why:** `isVisible()` returns the answer at that instant, so wrapping it in `expect` removes all retrying. The best-practices page names this as the thing not to do. `.not` on a web-first assertion keeps retrying until the element is gone.
- **Real example:** Orderly toast that disappears: `expect(await toast.isVisible()).toBe(false)` passes or fails by luck; `await expect(toast).not.toBeVisible()` and `toBeHidden()` wait for it. Same for the spinner on the slow dashboard.
- **Analogy:** Asking "is the bus here?" once and leaving, versus waiting at the stop until it comes.
- **Demo:** Browser: toasts and spinner · IDE: anti-pattern and fix side by side · Run: repeat the run several times to show the real flaky result, then the stable one.
- **Interview questions:** 1) What is wrong with `expect(await locator.isVisible()).toBe(true)`? 2) How do you assert an element is not visible? 3) Does `.not` still retry?
- **Sketchboard:** 1) A person glancing once at an empty bus stop and leaving, another waiting until the bus arrives.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/test-assertions
- **Real on screen:** Orderly /playground/dialogs with DevTools Elements watching the toast that vanishes after 1.5 seconds leave the tree. Then https://playwright.dev/docs/best-practices at the web-first assertions advice, and repeated terminal runs showing the flaky manual check beside the stable retried one.
- **Story beat:** A flaky check about a vanishing toast wasted a morning at Orderly, and the bug hunter replaces it with one that waits.

#### 10.5 Soft assertions and custom messages
- **Type:** demo · **Length:** 5 min
- **Goal:** Collect several failures in one run with `expect.soft()` and label assertions with a message.
- **Why:** A normal failure stops the test, so you fix one field, rerun, and find the next. Soft assertions mark the test failed but keep going, which suits checking many fields on one screen. A custom message says in plain words what was expected.
- **Real example:** The Orderly customer detail page: five fields checked softly after an edit, then a hard stop with `expect(test.info().errors).toHaveLength(0)` before the next step. Add a message as the second argument, such as 'should be logged in'.
- **Analogy:** A building inspector who writes down every fault on one visit instead of leaving at the first cracked tile.
- **Demo:** Browser: customer detail page · IDE: hard version, soft version, messages · Run: HTML report showing all failures and the messages.
- **Interview questions:** 1) What is a soft assertion and when do you use it? 2) How do you stop a test when soft assertions have failed? 3) How do you add a custom message to an assertion?
- **Sketchboard:** 1) An inspector with a clipboard listing several faults in one walk through a house.
- **Docs:** https://playwright.dev/docs/test-assertions
- **Real on screen:** Orderly /customers/:id with DevTools Elements on the details definition list after an edit. Then https://playwright.dev/docs/test-assertions at the soft assertions and custom message sections, and the HTML report listing all the soft failures with their messages in one run.
- **Story beat:** A customer record showed several wrong fields at once, and the bug hunter reports every fault in one Orderly run.

#### 10.6 `expect.poll` and `toPass`
- **Type:** demo · **Length:** 7 min
- **Goal:** Retry a value from any source with `expect.poll`, and a whole block with `toPass`.
- **Why:** Some truths are not on the page: an API status, a file, a count. `expect.poll` turns any function into a retried assertion (5 second default, `intervals` configurable). `toPass` retries a block of code, but its timeout is 0 by default and it does not respect the custom expect timeout, so you always pass one.
- **Real example:** Orderly slow dashboard: poll the API behind the polling status badge until the report is ready; then `toPass` around "refresh, then check the row".
- **Analogy:** Phoning the garage every few minutes until the car is ready, instead of driving over once.
- **Demo:** Browser: status badge changing · IDE: `expect.poll` with `message` and `timeout`, then `toPass` with `intervals` and `timeout` · Run: UI mode showing the repeated attempts.
- **Interview questions:** 1) When do you use `expect.poll`? 2) What is the default timeout of `toPass`? 3) `expect.poll` versus `toPass`: what is the difference?
- **Sketchboard:** 1) A person calling a garage at growing intervals on a timeline. 2) A loop arrow around a block of steps labelled "try again until it works".
- **Docs:** https://playwright.dev/docs/test-assertions
- **VERIFY:** Endpoint used for the status poll (not defined in the research file).
- **Real on screen:** Orderly /dashboard with the DevTools Network panel showing the status poll repeating every second until the badge reads Ready. Then https://playwright.dev/docs/test-assertions at the poll and toPass sections, including the default timeout note, and UI mode showing the repeated attempts.
- **Story beat:** Orderly's sales report says running, then ready, and the bug hunter keeps asking until it is done.

#### 10.7 `expect.configure` and assertion timeouts
- **Type:** demo · **Length:** 5 min
- **Goal:** Change the assertion timeout for one check, one group, or the project.
- **Why:** One slow report should not force a longer timeout on every assertion. Options go from narrow to wide: per assertion, a pre-configured instance with `expect.configure({ timeout })` or `expect.configure({ soft: true })`, and `testConfig.expect` for the project. Raising the global number hides slow pages.
- **Real example:** The Orderly 5-second report: a `slowExpect` instance for that page only, while the rest keep the 5 second default.
- **Analogy:** Giving one slow runner a later finish time instead of moving the finish line for everyone.
- **Demo:** Browser: slow dashboard · IDE: per-assertion timeout, `expect.configure`, config setting · Run: terminal, showing which checks waited longer.
- **Interview questions:** 1) How do you change the timeout of a single assertion? 2) What does `expect.configure` return? 3) Does the test runner set a default action timeout?
- **Sketchboard:** 1) A race track with one runner given a separate, later finish flag.
- **Docs:** https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/test-timeouts
- **Real on screen:** Orderly /dashboard with the DevTools Network panel showing the slow report request timing. Then https://playwright.dev/docs/test-assertions at the configure section and https://playwright.dev/docs/test-timeouts at the timeouts table, and the terminal run showing which checks waited longer.
- **Story beat:** One slow Orderly report should not slow every check, so the bug hunter gives only that page extra time.

#### 10.8 Value matchers and asymmetric matchers
- **Type:** demo · **Length:** 5 min
- **Goal:** Assert on plain values and objects, checking only the parts that matter.
- **Why:** Once a value is out of the page (a parsed response, a downloaded file, an array), non-retrying matchers are correct. Asymmetric matchers let one assertion say "an object with these fields, any id, a string containing this", instead of brittle full equality.
- **Real example:** A customer returned by the Orderly REST API: `toEqual`, `toMatchObject`, `toHaveLength`, `toContainEqual`, and `expect.objectContaining`, `expect.any`, `expect.stringContaining`, `expect.arrayContaining`, `expect.closeTo` for a price.
- **Analogy:** Checking a parcel by "right name and right street", without caring about the stamp.
- **Demo:** Browser: customer detail page for reference · IDE: assertions on the response body · Run: terminal, one real failure showing the diff.
- **Interview questions:** 1) When is a non-retrying matcher the right choice? 2) What is an asymmetric matcher? 3) `toEqual` versus `toStrictEqual` versus `toMatchObject`?
- **Sketchboard:** 1) A parcel label with two fields circled "must match" and the others greyed "anything is fine".
- **Docs:** https://playwright.dev/docs/test-assertions
- **VERIFY:** Customer endpoint path and response shape come from the Orderly OpenAPI document (app not built yet).
- **Real on screen:** Orderly /customers/:id beside the DevTools Network panel with one customer request selected and its Response tab open. Then https://playwright.dev/docs/test-assertions at the generic and asymmetric matchers section, and a real terminal failure showing the object diff.
- **Story beat:** The bug hunter checks the customer data behind Orderly's pages, caring only about the fields that matter to the shop.

#### 10.9 Your first custom matcher with `expect.extend`
- **Type:** demo · **Length:** 5 min
- **Goal:** Write one small custom matcher and understand its return shape.
- **Why:** When the same three-line check appears across many tests, a named matcher makes tests read like the business rule and gives one clear message. This is an introduction only; typing, `mergeExpects` and packaging come in the framework part.
- **Real example:** An Orderly order total: a `toHaveAmount` style matcher on a locator, as on the docs page, returning `message`, `pass`, `name`, `expected` and `actual`, and working with `.not` through `this.isNot`.
- **Analogy:** Teaching a colleague one word for a routine you keep explaining, so next time you just say the word.
- **Demo:** Browser: order summary with total · IDE: the matcher built on `baseExpect.extend`, then used in a test · Run: a real failure to see the custom message, then green.
- **Interview questions:** 1) How do you add a custom matcher in Playwright? 2) What must a matcher return? 3) How does a custom matcher support `.not`?
- **Sketchboard:** 1) A toolbox with standard tools and one hand-made tool with a name tag being added.
- **Docs:** https://playwright.dev/docs/test-assertions
- **Real on screen:** Orderly /orders/new with DevTools Elements on the computed total. Then https://playwright.dev/docs/test-assertions at the custom matchers section and its return shape, and a real failing run showing the custom message, then the green run.
- **Story beat:** Order totals keep coming up in Orderly bug reports, so the bug hunter gives that check its own name.

#### 10.10 Interview corner: Assertions
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain how Playwright assertions avoid flakiness and when each kind applies.
- **Why:** Assertion questions reveal whether a candidate understands retrying or has only copied examples.
- **Real example:** Answers point to the Orderly toast, the status badge and the order total.
- **Analogy:** A short oral exam where you explain your working, not just the answer.
- **Demo:** none
- **Interview questions:** 1) What are web-first assertions? 2) Why is `expect(await x.isVisible())` an anti-pattern? 3) Soft versus hard assertions? 4) `expect.poll` versus `toPass`, and their default timeouts? 5) How do you assert something disappears? 6) What does `expect.configure` do? 7) What are asymmetric matchers? 8) How do you write a custom matcher?
- **Sketchboard:** 1) Question cards with an oven-window icon on top. 2) Two boxes from 10.1 as a recap: "checks again and again" and "checks once".
- **Docs:** https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/best-practices
- **Real on screen:** Short clips from the section: the toast appearing in DevTools Elements on /customers/new, the soft failures in the HTML report, and the status poll repeating in the Network panel on /dashboard. Docs shown briefly: https://playwright.dev/docs/test-assertions and https://playwright.dev/docs/best-practices.
- **Story beat:** The bug hunter can now explain why Orderly's checks are strict but never flaky.

### Section 11: Pages, frames, tabs, dialogs, downloads and events  (9 lectures, about 53 min)
This section covers everything that happens outside the single page in front of you: new tabs, iframes, browser dialogs, files and page events. By the end the learner can follow the Orderly invoice into a new tab, fill the embedded payment form, handle dialogs, check a downloaded file and catch errors on the broken page.

#### 11.1 Multiple pages and popups: the new-tab invoice
- **Type:** demo · **Length:** 6 min
- **Goal:** Catch a page opened in a new tab or popup and keep testing in it.
- **Why:** A link with `target="_blank"` creates a second `Page`; your `page` variable still points at the first. You start waiting for the new page before the click, then await it. Each page behaves like a focused, active page, so no bring-to-front is needed.
- **Real example:** Orderly "Open invoice in new tab" with `context.waitForEvent('page')`; the `window.open` help page with `page.waitForEvent('popup')`; then assertions in both tabs and `context.pages()`.
- **Analogy:** A receptionist who watches the door before pressing the buzzer, so she sees who walks in.
- **Demo:** Browser: order page opening the invoice tab · IDE: promise before click, await after · Run: UI mode, showing both pages.
- **Interview questions:** 1) How do you handle a new tab in Playwright? 2) What is the difference between the `page` event on the context and the `popup` event on the page? 3) Do you need to switch windows before acting on one?
- **Sketchboard:** 1) Two browser tabs as two desks, one person able to work at both, with an arrow "new desk appears".
- **Docs:** https://playwright.dev/docs/pages · https://playwright.dev/docs/events
- **Real on screen:** Orderly /playground/windows with DevTools Elements on the target blank link, then the window.open help page opening in a second tab. Then https://playwright.dev/docs/pages at the handling new pages and popups sections, and the UI mode run showing both pages.
- **Story beat:** A customer said the invoice tab opened blank, so the bug hunter follows Orderly into the new tab and checks it.

#### 11.2 Frames: `frameLocator`, nested frames and the no-selector form
- **Type:** demo · **Length:** 6 min
- **Goal:** Locate and act on elements inside iframes, including nested ones.
- **Why:** An iframe is a separate document, so a page-level locator does not see inside it. `frameLocator` enters the frame and then you use the same `getBy` locators with auto-waiting. Older code grabs frame objects by name or URL and calls actions on them; locators are the documented first way.
- **Real example:** Orderly same-origin "payment form" iframe, the cross-origin widget, nested frames by chaining `frameLocator`, and `page.frameLocator()` with no selector (1.63), which searches any frame in the subtree.
- **Analogy:** A picture-in-picture television: to change the small picture's channel, you first select the small picture.
- **Demo:** Browser: payment page with frames outlined · IDE: frame, nested frame, no-selector form · Run: UI mode.
- **Interview questions:** 1) How do you interact with an element inside an iframe? 2) How do you handle nested iframes? 3) Since 1.64, how is an element inside a hidden iframe treated?
- **Sketchboard:** 1) A big screen with a small screen inside it and a smaller one inside that, a hand stepping through each frame.
- **Docs:** https://playwright.dev/docs/frames · https://playwright.dev/docs/release-notes (1.63, 1.64)
- **VERIFY:** The no-selector `frameLocator()` is in the 1.63 release notes but not on the Frames guide page; read the API reference entry before scripting.
- **Real on screen:** Orderly /playground/frames with DevTools Elements expanding the payment iframe document, the nested iframe two levels deep and the iframe inside a shadow root, the frame picker in the Console showing each frame. Then https://playwright.dev/docs/frames, and the UI mode run filling the payment form.
- **Story beat:** The payment form lives inside an iframe, and the bug hunter steps inside it to test the part customers pay through.

#### 11.3 Native dialogs and `beforeunload`
- **Type:** demo · **Length:** 6 min
- **Goal:** Accept, dismiss and read `alert`, `confirm`, `prompt` and `beforeunload` dialogs.
- **Why:** Native dialogs are not in the DOM, so no locator finds them. With no listener, Playwright dismisses them automatically. The listener must be registered before the action, and it must accept or dismiss: a listener that only logs the message makes the action hang.
- **Real example:** Orderly dialogs page: confirm before deleting a customer (`dialog.accept()`), a prompt answered with `page.once('dialog', ...)`, checking `dialog.message()` and `dialog.type()`, and the unsaved-changes `beforeunload` via `page.close({ runBeforeUnload: true })`.
- **Analogy:** A doorman who must be told in advance what to answer when someone knocks.
- **Demo:** Browser: dialogs page · IDE: default dismiss, accept handler, the hanging "log only" mistake, `beforeunload` · Run: real hang and timeout, then green.
- **Interview questions:** 1) What happens to an `alert` if you register no handler? 2) Why must the listener be set before the click? 3) Why can a dialog listener make a test hang?
- **Sketchboard:** 1) A doorman holding a note "say yes" before a visitor knocks. 2) A doorman who only writes down the question and never answers, with a queue forming.
- **Docs:** https://playwright.dev/docs/dialogs · https://playwright.dev/docs/events
- **Real on screen:** Orderly /playground/dialogs with native alert, confirm and prompt shown in Chrome, and DevTools Elements proving they are not in the DOM. Then https://playwright.dev/docs/dialogs at the default dismiss note and the beforeunload section, and the real hanging run with its timeout, then green.
- **Story beat:** A delete confirmation in Orderly was silently dismissed in tests, and the bug hunter tells the doorman what to answer.

#### 11.4 HTML modals are not dialogs
- **Type:** demo · **Length:** 5 min
- **Goal:** Test HTML modals, nested modals and drawers with ordinary locators and assertions.
- **Why:** A modal built in HTML is part of the page, so `page.on('dialog')` never fires for it. Learners often mix the two up. You scope locators to the modal and let actionability protect you: a control behind the overlay does not receive events, so a click on it waits and fails, as it should.
- **Real example:** Orderly HTML `<dialog>` modal for editing a customer, the nested confirm modal inside it, and the drawer: locate by role, act inside with chaining or `within`, assert it closes with `toBeHidden`, and check focus with `toBeFocused`.
- **Analogy:** A note pinned on the notice board (part of the room) versus someone knocking at the door (outside the room).
- **Demo:** Browser: modal, nested modal, drawer · IDE: scoped locators and focus checks · Run: UI mode; a blocked background click shown as a real failure.
- **Interview questions:** 1) How is an HTML modal different from a JavaScript dialog for a test? 2) How do you scope actions to a modal? 3) What stops Playwright clicking a button behind an overlay?
- **Sketchboard:** 1) A room with a notice board note and a separate figure knocking on the door, labelled "in the page" and "from the browser".
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/actionability · https://playwright.dev/docs/dialogs
- **Real on screen:** Orderly /playground/dialogs with DevTools Elements on the HTML modal, the nested modal and the drawer, the Accessibility pane showing role dialog, aria-modal and its name. Then https://playwright.dev/docs/dialogs to show it covers native dialogs only, and the real blocked background click failure in UI mode.
- **Story beat:** Orderly has both browser dialogs and page modals, and the bug hunter stops confusing the two.

#### 11.5 Downloads: CSV and PDF
- **Type:** demo · **Length:** 6 min
- **Goal:** Catch a download, save it, and check its name and content.
- **Why:** A download is an event, not a page change. The safe pattern is: create the promise with `page.waitForEvent('download')`, click, then await. Downloaded files are deleted when the browser context closes, so you call `download.saveAs()` if you need to keep one.
- **Real example:** Orderly CSV export from the customers table: assert `download.suggestedFilename()`, save it, read the rows and compare with the table. Then the PDF invoice: assert the file name and that the file is not empty.
- **Analogy:** Holding out your hands before someone throws the ball, not after.
- **Demo:** Browser: customers table export and invoice download · IDE: the promise pattern, `saveAs`, reading the CSV with Node · Run: UI mode, attachment visible in the report.
- **Interview questions:** 1) How do you test a file download? 2) Where do downloaded files go and when are they removed? 3) Why create the download promise before the click?
- **Sketchboard:** 1) A person with open hands ready, a second person throwing a paper file, arrow labelled "ready first, then click".
- **Docs:** https://playwright.dev/docs/downloads
- **VERIFY:** Exact file names of Orderly's exports (app not built yet). Reading PDF text needs a library not covered in the research files; keep the PDF check to name and size unless verified.
- **Real on screen:** Orderly /customers with the Export CSV click and the DevTools Network panel showing the CSV export request and its download headers, then the file opened. Then https://playwright.dev/docs/downloads at its explanation of when files are deleted, and the HTML report with the saved file attached.
- **Story beat:** Orderly's accountant says the customer export lost rows, so the bug hunter downloads it and compares it with the table.

#### 11.6 Page events on the broken page: console, `pageerror`, `requestfailed`
- **Type:** demo · **Length:** 6 min
- **Goal:** Listen for console messages, uncaught errors and failed requests, and fail a test on them.
- **Why:** A page can look fine while its console fills with errors. Listening with `page.on()` lets a test notice what a human with DevTools open would notice. Listeners must be added before the action that triggers the event.
- **Real example:** The Orderly "broken" page with console errors and a failed request: collect `page.on('console')` errors, `page.on('pageerror')` and `page.on('requestfailed')` into arrays and assert they are empty; show `page.off()` and `page.once()`. Mention `page.consoleMessages()` and `page.pageErrors()` as the pull-style option.
- **Analogy:** A smoke detector: the room looks normal, but it hears what you do not see.
- **Demo:** Browser: broken page with DevTools console open · IDE: three listeners and the assertions · Run: real red run listing the captured errors, then the trace Console tab.
- **Interview questions:** 1) How do you fail a test when the page logs a console error? 2) `console` event versus `pageerror` event? 3) How do you listen for an event only once?
- **Sketchboard:** 1) A tidy room with a smoke detector on the ceiling picking up three kinds of signal: "message", "crash", "failed delivery".
- **Docs:** https://playwright.dev/docs/events · https://playwright.dev/docs/api/class-page · https://playwright.dev/docs/release-notes (1.56, 1.59)
- **VERIFY:** `pageerror` and `requestfailed` appear only in the Page API event list in the research; read both API entries before scripting. The CSP violation on the broken page is left out until its event is verified.
- **Real on screen:** Orderly /playground/broken with the DevTools Console showing the logged error, the warning and the uncaught error, and the Network panel showing the 404 image and the 500 call in red. Then https://playwright.dev/docs/events, the real red run listing the captured errors, and the trace Console tab.
- **Story beat:** An Orderly page looked fine while its console filled with errors, and the bug hunter makes the test notice what customers never see.

#### 11.7 `evaluate`, and why handles are discouraged
- **Type:** demo · **Length:** 6 min
- **Goal:** Run JavaScript in the page with `page.evaluate()` when it is the right tool, and avoid `ElementHandle`.
- **Why:** `evaluate` reaches things no user action can: reading a browser value, or stubbing a function. Using it to click or read text bypasses actionability and tests something no user did. Handles are labelled Discouraged in the docs: a handle points at one element that may be stale, while a locator re-resolves.
- **Real example:** On Orderly: read a stored preference with `evaluate`, pass a test variable as the argument (the documented wrong and correct closure example), then replace a legacy `page.$()` block with a locator and a web-first assertion.
- **Analogy:** Asking the building's caretaker to do something through the service door; fine for the meter reading, wrong for "pretend a customer walked in".
- **Demo:** Browser: Orderly preferences · IDE: `evaluate` with an argument, then handle code rewritten · Run: UI mode.
- **Interview questions:** 1) When should you use `page.evaluate()`? 2) Why can you not use a test variable directly inside `evaluate`? 3) Why are element handles discouraged?
- **Sketchboard:** 1) A building with a front door "what users do" and a service door "evaluate", a caretaker at the service door.
- **Docs:** https://playwright.dev/docs/evaluating · https://playwright.dev/docs/handles
- **Real on screen:** Orderly /customers with the DevTools Console evaluating a stored value from local storage, and the Application panel showing that key. Then https://playwright.dev/docs/evaluating at the passing arguments example, and https://playwright.dev/docs/handles at its discouraged note, then the UI mode run.
- **Story beat:** An old Orderly test pretended to be a customer through the service door, and the bug hunter sends it back through the front.

#### 11.8 Screenshots and videos: the basics
- **Type:** demo · **Length:** 6 min
- **Goal:** Take page, full-page and element screenshots, and turn on video for failing tests.
- **Why:** Pictures help when you need to show a person what happened. For debugging on CI the docs prefer traces to videos and screenshots, so we keep this short and set expectations. Video is off by default and is only available after the page or context is closed.
- **Real example:** Orderly dashboard: `page.screenshot()` with `path`, `fullPage: true`, an element screenshot of the order summary; then `video: 'retain-on-failure'` in the config and the file in the test output directory. Name the seven shared modes of `trace` and `video`.
- **Analogy:** A dashcam: mostly you delete the footage, you keep it when something went wrong.
- **Demo:** Browser: dashboard · IDE: three screenshot calls and the `video` config line · Run: a failing test, then the video in the HTML report.
- **Interview questions:** 1) How do you take a full-page or single-element screenshot? 2) Which video modes exist and what is the default? 3) Why are traces preferred over videos for CI debugging?
- **Sketchboard:** 1) A car with a dashcam and two bins: "nothing happened, delete" and "something happened, keep".
- **Docs:** https://playwright.dev/docs/screenshots · https://playwright.dev/docs/videos · https://playwright.dev/docs/best-practices
- **VERIFY:** The videos guide lists four modes; confirm all seven on the `testOptions.video` API page. 1.66 `screencast.start({ path: 'video.mp4' })` is left out: re-read docs for 1.66.
- **Real on screen:** Orderly /dashboard captured as page, full-page and element screenshots, opened from the test output folder. Then https://playwright.dev/docs/screenshots and https://playwright.dev/docs/videos at the video modes, and a failing test's video playing inside the HTML report.
- **Story beat:** The bug hunter attaches pictures of the broken Orderly dashboard so the developers can see what went wrong.

#### 11.9 Interview corner: Pages, frames, dialogs, downloads and events
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer the "how do you handle..." questions for tabs, iframes, alerts and downloads.
- **Why:** These are classic interview questions carried over from older tools, and the Playwright answers are different and shorter.
- **Real example:** Answers use the Orderly invoice tab, payment iframe, delete confirm, CSV export and broken page.
- **Analogy:** Packing a travel checklist: one line per situation you will certainly meet.
- **Demo:** none
- **Interview questions:** 1) How do you handle a new tab or popup? 2) How do you work inside an iframe, and a nested one? 3) What happens to an unhandled `alert`? 4) HTML modal versus native dialog? 5) How do you verify a download? 6) How do you catch console errors? 7) When is `evaluate` appropriate? 8) Why not `ElementHandle`?
- **Sketchboard:** 1) Question cards with icons: two tabs, a frame inside a frame, a doorbell, a falling file, a smoke detector.
- **Docs:** https://playwright.dev/docs/pages · https://playwright.dev/docs/frames · https://playwright.dev/docs/dialogs · https://playwright.dev/docs/downloads · https://playwright.dev/docs/handles
- **Real on screen:** Short clips from the section: the second tab on /playground/windows, the iframe tree in DevTools Elements on /playground/frames, a native confirm on /playground/dialogs, and the Console errors on /playground/broken. Docs shown briefly: https://playwright.dev/docs/pages and https://playwright.dev/docs/frames.
- **Story beat:** Every tab, frame and dialog the bug hunter met at Orderly becomes a short answer the viewer can give in an interview.

### Section 12: The tools: codegen, UI mode, Inspector, VS Code  (6 lectures, about 35 min)
This section turns the tools the learner has seen in passing into daily habits. By the end the learner can record a test with emulation and saved sign-in, debug in UI mode, the Inspector and VS Code, and switch on the two debug environment variables.

#### 12.1 Codegen in depth, with emulation and auth flags
- **Type:** demo · **Length:** 7 min
- **Goal:** Record actions and assertions with codegen, under a chosen device or locale and with saved sign-in.
- **Why:** Codegen is a fast first draft and a locator teacher: it prioritizes role, text and test id locators and makes them unique. It is not a finished test, so we record, then edit. Flags save you from recording the login every time.
- **Real example:** Record "create a customer" on Orderly with `npx playwright codegen`: toolbar assertions 'assert visibility', 'assert text', 'assert value'. Then `--device`, `--viewport-size`, `--color-scheme`, `--timezone`, `--geolocation`, `--lang`, and `--save-storage` / `--load-storage` to stay signed in. Name `--user-data-dir` and `--http-credentials`.
- **Analogy:** A dictation machine: it writes down what you say, and you still edit the letter before sending.
- **Demo:** Browser: codegen window on Orderly with the Inspector · IDE: pasting the recording and cleaning it up · Run: the edited test in the terminal.
- **Interview questions:** 1) What is codegen good for and what are its limits? 2) How do you record as a mobile device or in another language? 3) How do you avoid recording the login each time, and what must you not commit?
- **Sketchboard:** 1) A person speaking into a dictation machine that prints a draft, then the person correcting it with a pen. 2) A row of masks: phone, dark theme, globe, clock, labelled "record as".
- **Docs:** https://playwright.dev/docs/codegen · https://playwright.dev/docs/codegen-intro
- **VERIFY:** The page text says `--viewport` but the example flag is `--viewport-size`; confirm with `npx playwright codegen --help` on 1.66. The storage file must be in `.gitignore`.
- **Real on screen:** npx playwright codegen on Orderly /customers/new, showing the codegen browser and the Inspector recording actions and the assert visibility, assert text and assert value toolbar buttons. Then https://playwright.dev/docs/codegen at its emulation and preserve authenticated state sections, and the edited test in the terminal.
- **Story beat:** The bug hunter records the create-customer journey at Orderly as a first draft, then edits it into a test the team would keep.

#### 12.2 UI mode: panels and watch mode
- **Type:** demo · **Length:** 6 min
- **Goal:** Run, filter, inspect and re-run tests in UI mode.
- **Why:** UI mode is one window with the test list, a time-travel trace of every run and a locator picker, so you see what the test saw at each step. The docs call it highly recommended for local work. Running headed and staring at a fast browser shows you much less.
- **Real example:** The Orderly customers spec in `npx playwright test --ui`: filter by text, `@tag`, status and project; timeline; Actions with Before and After; pop-out DOM snapshot; Pick locator; Source, Call, Log, Errors, Console, Network, Attachments. Turn on the eye icon and edit a locator to see watch mode.
- **Analogy:** A video referee's desk: replay any moment, from any angle, as often as you like.
- **Demo:** Browser: none needed, UI mode shows the snapshots · IDE: editing the spec while watch mode re-runs · Run: UI mode throughout.
- **Interview questions:** 1) What does UI mode give you over a headed run? 2) What is watch mode? 3) Why might tests that need a setup project fail in UI mode at first?
- **Sketchboard:** 1) A referee at a desk with a replay dial and a timeline strip of small blank frames.
- **Docs:** https://playwright.dev/docs/test-ui-mode
- **VERIFY:** `--ui-host` and `--ui-port` are mentioned with the docs' security note only; not demonstrated.
- **Real on screen:** npx playwright test --ui on the Orderly customers spec: the test list with filters, the timeline, Actions with Before and After, the pop-out DOM snapshot, Pick locator and the Source, Log, Console and Network tabs, then watch mode re-running on save. Plus https://playwright.dev/docs/test-ui-mode.
- **Story beat:** The bug hunter replays an Orderly test step by step like a video referee, instead of squinting at a fast browser.

#### 12.3 The Inspector and `page.pause()`
- **Type:** demo · **Length:** 6 min
- **Goal:** Step through a test with the Playwright Inspector and stop at a chosen line.
- **Why:** When you need the live browser, not a recording, `--debug` opens the browser headed with the Inspector, sets the default timeout to 0 and runs tests one by one. `await page.pause()` acts as a breakpoint. It must never be left in committed code.
- **Real example:** Debug the Orderly order form test: `npx playwright test` with a file and line and `--debug`, step over actions, read the actionability logs while a click waits, edit a locator live in the Pick Locator field, then resume to a `page.pause()`.
- **Analogy:** A film editor moving frame by frame with a jog wheel.
- **Demo:** Browser: Orderly order form, paused · IDE: the spec with one `page.pause()` · Run: Inspector toolbar (step, play, pause) and its log.
- **Interview questions:** 1) What does `--debug` change about a run? 2) What is `page.pause()` for? 3) How do you debug one test on one browser only?
- **Sketchboard:** 1) A film strip with a jog wheel and a hand advancing one frame at a time, with a pause sign on one frame.
- **Docs:** https://playwright.dev/docs/debug · https://playwright.dev/docs/running-tests
- **Real on screen:** The Playwright Inspector opened by the debug flag on the Orderly order form at /orders/new, stepping over actions, reading the actionability log, editing a locator live and resuming to the pause. Then https://playwright.dev/docs/debug at the Inspector section and https://playwright.dev/docs/running-tests.
- **Story beat:** An Orderly order form test fails only sometimes, so the bug hunter pauses the live browser and steps through it.

#### 12.4 The VS Code extension: run, debug, pick locator, record at cursor
- **Type:** demo · **Length:** 6 min
- **Goal:** Run and debug tests, pick locators and record steps without leaving the editor.
- **Why:** The docs recommend the VS Code debugger for local debugging: errors appear in the editor with the call log, breakpoints work, and with `Show Browser` on, clicking a locator in code highlights it in the browser. Switching windows for each of these costs attention.
- **Real example:** The Orderly customers spec: run from the green triangle, choose projects, `Show Browser`, set a breakpoint and `Debug Test`, live-edit a locator, `Pick locator`, then `Record at cursor` to add steps in the middle of the test, and `Show Trace Viewer`.
- **Analogy:** A workbench where every tool hangs within arm's reach.
- **Demo:** Browser: Orderly beside the editor with highlights · IDE: Testing sidebar and Playwright sidebar · Run: Test Explorer results and inline error.
- **Interview questions:** 1) How do you debug a Playwright test in VS Code? 2) What does `Record at cursor` do and what does it need? 3) How do you check a locator without running the test?
- **Sketchboard:** 1) A workbench with tools on hooks labelled "run", "pause and look", "point at it", "record here".
- **Docs:** https://playwright.dev/docs/getting-started-vscode · https://playwright.dev/docs/debug · https://playwright.dev/docs/codegen
- **Real on screen:** VS Code with the official Playwright extension on the Orderly customers spec: Testing sidebar, Show Browser highlighting locators on /customers, a breakpoint hit with Debug Test, Record at cursor and Show Trace Viewer. Then https://playwright.dev/docs/getting-started-vscode at its debugging section.
- **Story beat:** The bug hunter fixes Orderly tests without leaving the editor, with the shop open right beside the code.

#### 12.5 `PWDEBUG=console` and `DEBUG=pw:api`
- **Type:** demo · **Length:** 5 min
- **Goal:** Try locators in the browser console and print Playwright's API log.
- **Why:** Sometimes the fastest check is in DevTools, and sometimes you need a written log of what Playwright did, for example on a machine with no display. Two environment variables give you both without changing test code.
- **Real example:** Run an Orderly spec with `PWDEBUG=console` and use the `playwright` object in DevTools: `playwright.locator()`, `playwright.inspect()`, `playwright.selector()`. Then run with `DEBUG=pw:api` and read the log of a click that waited.
- **Analogy:** The first is a test bench for one part; the second is the flight recorder.
- **Demo:** Browser: DevTools console on the customers page · IDE: the spec, unchanged · Run: terminal with the verbose API log.
- **Interview questions:** 1) How can you test a locator in the browser's own console? 2) What does `DEBUG=pw:api` print? 3) When would you choose logs over UI mode?
- **Sketchboard:** 1) A single machine part on a test bench with a probe. 2) An orange flight-recorder box with a paper tape coming out.
- **Docs:** https://playwright.dev/docs/debug
- **VERIFY:** The docs show the Bash form; record the PowerShell form for Windows learners from the same page's tabs before scripting.
- **Real on screen:** Orderly /customers with the DevTools Console using the playwright object to try a locator, highlighting matches on the page. Then the terminal with the verbose pw:api log of a click that waited, and https://playwright.dev/docs/debug at its browser developer tools and verbose API logs sections.
- **Story beat:** On a machine with no screen the bug hunter still reads exactly what Playwright did on Orderly.

#### 12.6 Interview corner: The tools
- **Type:** interview · **Length:** 5 min
- **Goal:** Describe a debugging workflow and say which tool fits which problem.
- **Why:** "How do you debug a failing test?" separates people who have used Playwright daily from people who have read about it.
- **Real example:** A failing Orderly test: UI mode locally, the Inspector for a live look, VS Code for breakpoints, traces on CI.
- **Analogy:** A mechanic choosing between the eye, the stethoscope and the diagnostic computer.
- **Demo:** none
- **Interview questions:** 1) Walk me through debugging a failing test locally. 2) Codegen: when do you use it and what do you fix afterwards? 3) UI mode versus `--debug`? 4) What is `page.pause()`? 5) How do you get a locator quickly? 6) What do `PWDEBUG=console` and `DEBUG=pw:api` do? 7) Local debugging versus CI debugging: which tools?
- **Sketchboard:** 1) A mechanic in front of three tools on a wall, choosing one. 2) A simple decision path: "local and quick", "need the live browser", "need breakpoints", "happened on CI".
- **Docs:** https://playwright.dev/docs/debug · https://playwright.dev/docs/test-ui-mode · https://playwright.dev/docs/codegen · https://playwright.dev/docs/best-practices
- **Real on screen:** Short clips from the section: the codegen Inspector on /customers/new, the UI mode timeline, a VS Code breakpoint in the customers spec, and the DevTools Console with the playwright object. Docs shown briefly: https://playwright.dev/docs/debug and https://playwright.dev/docs/test-ui-mode.
- **Story beat:** The first bug hunt ends with a habit: pick the right tool for each Orderly failure, then fix it calmly.
