# 12.1 · Codegen in depth, with emulation and auth flags

## Part A

### A1

I've just saved a new customer in Orderly. If I hand you a recording of my clicks, can you tell whether the save worked? Look at the form. I can fill every box and press Save, and a recorder can write all of that down. The test still needs to say what success looks like. Let's turn one trip through this form into that kind of test. Here's the question I want the draft to answer. If the form accepted the click but never created the record, what would I need to check to catch that?

### A2

The code generator opens two windows. You work in the browser, and Playwright writes the steps in the Inspector. As you interact, the generator looks at the rendered page. It favors descriptions based on role, text, and test identifiers. If a description matches more than one element, it tries to narrow it down. That's why the draft can name the Save button instead of just recording where you clicked. That suggestion is yours to read. If the description points at the wrong control, the fact that the recorder produced it doesn't make it the right step for your test.

### A3

Think of a dictation machine. I say a sentence, play it back, and put the words on paper. Now I've got a draft. Read the draft back. Did I say what I meant? It's the same with a recording. Filling in the fields describes my actions. Deciding that the new customer should appear as a heading gives those actions a purpose. Try reading just the verbs in the draft. Fill, fill, fill, click. Those tell you what you did. Without an expectation, none of them asks whether the new record appeared.

### A4

Let's do it in the recording browser. Fill the customer details, then press Save. Follow the Inspector as those steps appear. Now look at the assertion tools. Visibility asks whether something can be seen. Text checks that an element contains the words you expect. Value checks what a field holds. Pick the tool and then the element. For this journey, the new heading is one good thing to check. What if you only checked the value of the Name field before clicking Save? You'd know what went into the form, and still have no evidence that saving worked.

### A5

What if the bug only happens on a phone? Set the device before you record. A device preset changes settings together, including the viewport and the browser's user agent. You can also set just the viewport size, choose a light or dark theme, or set the location, language, and time zone. Those settings describe the browser you'll record in. Your test still needs its own check. Changing the viewport alone changes the space available to the page. Choosing the whole device preset also changes how the browser identifies itself. Pick the one that matches your question.

### A6

Here's the guide's other shortcut. Sign in once, save the browser's storage state, and load it when you record again. Treat that file like a login and keep it out of source control. A separate browser profile is another option. HTTP credentials are for sites using HTTP authentication. For Orderly, the edited lesson uses a fresh workspace and a sign in helper. The difference is when setup happens. Loading stored state helps during the next recording. Calling the helper is part of the edited test and happens whenever that test runs. Let's open that test.

## Part C

Record each passage as a separate clip for the course editor.

### c01

Here is the edited test, called create a customer. The request fixture helps set up the data. The page fixture drives the visible customer journey.

### c02

First we ask the course helper for a fresh workspace, then use its administrator to sign in. Every run starts with its own data, so creating this customer again won't collide with a previous run.

### c03

Now we open the new customer form. The first line finds the Name field by its label and fills in the sample customer's name. That's the name the test is going to look for after saving.

### c04

The next two lines fill Email and Company by their labels. Both are ordinary form actions. Neither one establishes that the customer was created.

### c05

The Save button is found by role and by its accessible name. Clicking it submits the form. Now the test switches from doing the work to checking the outcome.

### c06

The first expectation looks for a visible heading with the name we just entered. That checks that this particular customer appears on the resulting page.

### c07

The second expectation checks the status region for the words Customer saved. One check identifies the customer, and the other checks the confirmation message.

### c08

Now run the edited file. This is the one test the course notes verified as passing. The recording options and saved sign in we discussed belong to the recording session. This test uses the helpers you saw at the top.

## Part D

Remember the two windows. Do the action in the browser, then read what the Inspector wrote. Ask what a learner or customer would see if the action succeeded, and add a check for that. Pick a device or locale before recording if the environment matters. When you reuse signed in state, keep the saved file private. For our customer form, the lasting evidence is the heading and the save notification. A clean test tells you why those two things matter. Try one last check on the draft. Point to the step that would fail if the button accepted the click but the confirmation never appeared. If you can't find one, you've recorded a journey and still need to describe its destination. Thanks for watching, and I'll see you in the next one.
