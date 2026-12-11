# Lecture 7.2 · getByRole first, and why

Playwright Test Automation: Basics to Mastery · Lecture 7.2

Parts A and D are voiced by Tej_voice. The Chrome and documentation demonstrations are embedded in Part A. The ten isolated coding clips are provided for the editor of Part C. Timecodes below are local to each delivered movie.

## Part A · Explanation and real screens

### A1 · Two places that say Sign in · 0:00.0–0:23.8

Orderly says Sign in twice. Our first bug hunt starts right here. Which one should the test click? You'd tell a colleague, click the Sign in button. You just gave Playwright two clues. Button tells it the job. Sign in tells it which one you mean. Let's follow that request into the browser.

### A2 · Follow the request · 0:23.8–0:59.8

The test holds a description of the element it wants. That's a locator. When we ask for a click, Playwright looks for that element on the page in the browser. Peel back the page. The browser gives us another view of this page, called the accessibility tree. It shows what each part means, including its role and name. Playwright matches those properties on the page itself. Follow the match back to the form and there's the actual button.

### A3 · Same words, different jobs · 0:59.8–1:30.7

Let's try each clue on its own. Look at the words Sign in above the fields. That's a heading. It introduces the form. On the button, those same words describe an action. That difference in jobs is what the role tells you. Ask for a button and the heading drops out. But there's also a button over by the store search. How do we tell those two buttons apart?

### A4 · Where the name comes from · 1:30.7–2:03.6

Look at the empty Email box. It's empty, yet this textbox has a name. It gets Email from the label connected to the field. Our Sign in button gets its name from the words printed on its face. Now look at the button beside the store search. There's a symbol on it. What could a screen reader call that? The developer gave it an ARIA label that says Find. Find is its accessible name, even though the word isn't printed on the button.

### A5 · The checkout moves · 2:03.6–2:38.0

Here's why this survives a redesign. Imagine a shop assistant showing you a checkout screen. They say, press the third grey thing in the second row. Now slide a new control into that row. Where does your finger land? A CSS selector that depends on position has the same problem. A class selector can break when a designer renames the class. Suppose they'd said, press the Checkout button. You'd still find it after the move. Back on Orderly, our test still finds Sign in as long as its role and name still match.

### A6 · Read the two values in Chrome · 2:38.0–3:19.1

Now let's check those clues in Chrome DevTools. On the Orderly form, inspect the Sign in button. In Elements, you can see which bit of the page you've selected. Keep that selection and open Accessibility. Look at the computed properties. The role is button. The name is Sign in. Here's the thing I like about this example. Those fields are empty and the button is disabled, but it already has both properties. You can identify exactly what you'd click before it's ready to be pressed.

### A7 · Why the guide puts role first · 3:19.1–3:49.3

Let's check the recommendation in the Playwright locators guide. Scroll to Locate by role. It recommends starting here because roles reflect how people and assistive technology perceive the page. Try reading our locator out loud again. The button named Sign in. Someone can point to it even if they've never seen how the page was built. Let's take that description into the editor.

## Part C · Coding narration

The following is the supplied coding script, in clip order.

### c01

So let's write it. We'll sign in to Orderly using nothing but roles, the same way a person would describe the page out loud.

### c02

Email and password both get getByRole with the role textbox. Yes, a password field is a textbox too. And the name is the label the user reads, the exact one we just saw in the accessibility tree.

### c03

Here's why that matters. If a designer renames a CSS class or wraps the field in three new divs tomorrow, this line doesn't notice. The label didn't change, so the locator didn't break.

### c04

The button gets the same treatment: role button, name Sign in. Then we fill the fields and click.

### c05

Now we prove we actually arrived. We expect the Dashboard heading to be visible, click the Customers link, and expect the Customers heading. Every one of these reads like a sentence a user would say.

### c06

The second test is about the name option, because it has three moods. A plain string matches any part of the name and ignores case. So lowercase place order still finds the Place order button.

### c07

Add exact true, and now it must be the whole name with the same case. That's how you stop Cancel from also matching Cancel order.

### c08

And a regular expression gives you full control. Here we anchor it at both ends and make it case insensitive.

### c09

Let's run both tests and watch the browser.

### c10

Two green tests. No CSS selectors, no XPath, no waits. Just roles and names, exactly the way your users see the page.

## Part D · Remember

### D1 · Remember the two clues · 0:00.0–0:41.4

Back on Orderly, remember this for your next test. Start by naming the job. A heading introduces the form, and a button submits it. Then ask which one. The accessible name might come from a field label, the words on a button, or an ARIA label on an icon. If the layout changes, listen to your description again. Would you still say, press the Sign in button? When you're unsure, inspect the control and read its role and name in DevTools. Thanks for watching, and I'll see you in the next one.
