# Sources for “Get by role first, and why”

Reviewed December 10, 2026. The source recordings and measurements are in the pilot’s `reel/evidence` folder.

| Lesson claim | Primary evidence |
| --- | --- |
| A locator describes an element. When an action uses the locator, Playwright resolves it against the current page. Role and accessible name can narrow the match to one control. | [Playwright locator guide](https://playwright.dev/docs/locators#locating-elements), [Locate by role](https://playwright.dev/docs/locators#locate-by-role) |
| Buttons, links and headings have roles that convey their function. Semantic HTML elements often supply their role automatically. | [MDN on ARIA roles](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles) |
| Accessible names can come from an associated label, the contents of a button, or an author-provided ARIA label. The applicable sources depend on the element. | [MDN on accessible names](https://developer.mozilla.org/en-US/docs/Glossary/Accessible_name) |
| Chrome exposes the selected Orderly control’s computed role, name and disabled state. The illustrated tree uses this semantic view to explain matching. The Playwright guide describes resolving the element on the page at action time. | [Native Chrome capture](reel/evidence/devtools-accessibility-raw.png), [MDN on accessible names](https://developer.mozilla.org/en-US/docs/Glossary/Accessible_name), [Playwright locator guide](https://playwright.dev/docs/locators#locating-elements) |
| A selector tied to a class or a control’s position is vulnerable to changes in those implementation details. A role and name can identify the same control across a visual redesign so long as the same description still selects it uniquely. | [Playwright best practices](https://playwright.dev/docs/best-practices#prefer-user-facing-attributes-to-xpath-or-css-selectors), [Playwright on CSS locators](https://playwright.dev/docs/other-locators#css-locator) |
| Playwright recommends starting with role locators because they reflect how people and assistive technology perceive the page. The actual guide’s heading and recommendation appear in the film. | [Locate by role](https://playwright.dev/docs/locators#locate-by-role) |

## Evidence from the real Orderly app

The demonstration used an isolated Orderly server and Google Chrome 159.0.8154.58. The course’s Playwright package was version 1.66.0. See `reel/evidence/orderly.json` and `reel/evidence/extra-control-evidence.json` for observed roles, names, field labels and button geometry. [Orderly sign-in page used for the recording](http://localhost:4500/login)

- Chrome exposed a heading and a button both named **Sign in**. On the empty form the button was disabled and retained that name and role. The button’s text content was **Sign in**.
- The Email field’s visible associated label was **Email**. The search button contained an icon and no text. Its ARIA label was **Find**.
- In this captured app and browser, both the **Email** and **Password** queries by textbox role matched one field each. Treat the password result as a versioned observation about this example. The official guide also demonstrates locating a password field by its associated label. [Locate by label](https://playwright.dev/docs/locators#locate-by-label)
- `devtools-elements-raw.png` and `devtools-accessibility-raw.png` are native macOS window captures of the same selected control in Chrome. The former has the Elements tab selected. The latter includes the Accessibility pane with the computed name and role. Presentation crops conceal surrounding markup and unrelated attributes. The magnified excerpt combines the actual computed-properties header and name row with the actual role row. `capture-editorial.json` records the source coordinates.
- The docs scene uses two genuine screenshots from different positions in the same guide. One shows the section heading and the other shows the publisher’s recommendation. The tighter crops exclude source-code examples. The uncut frames are `docs-section-native.png` and `docs-recommendation-native.png`.
