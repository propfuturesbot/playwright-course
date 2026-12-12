# 12.2 · UI mode, panels and watch mode

## Part A

### A1

Watch the Orderly customer table while a test changes it. Blink at the wrong moment and you can miss the change. Suppose a developer asks whether the test clicked Next, and what the table showed immediately afterward. Do you want to run the whole thing again and try to catch it? Open UI mode instead. It keeps the actions from the run alongside snapshots of the page. You can select the click after the run is over and inspect exactly that point. Let's find the customer tests and see how that works.

### A2

Start with the list on the left. You can run the whole file or point to one test and use its play button. The name filter is handy if you remember what you're looking for. Tags group tests on purpose, and status and project filters narrow the list in different ways. Once you've run a test, follow the timeline at the top. Hover to find the moment you care about. Then select its action. Before and After let you compare the page as it was on either side of that action. Here the click's After view still shows page one, and the following check is where we can confirm page two.

### A3

Think of a video referee at a replay desk. From the stands you see a play once. At the desk you can stop the replay and move back to the moment that matters. Now give that referee two views of the same action. The first holds the moment before the click. The second holds the moment after it. If the question is whether the page changed, those two views belong together. If the question is what the test was trying to click, turn to the action details beside them.

### A4

Back in UI mode, select an action and pop its page snapshot into a separate window. You can inspect it while keeping the test runner in view. Turn on Pick locator and hover over an element in the snapshot. Click it to take the suggested locator into the playground. Now look at the panels. Source puts the action back in the test. Call describes the action, and Log shows what Playwright did while carrying it out. If a click spent time waiting, that's where you can read the steps instead of guessing from the picture.

### A5

There's more evidence beyond the action. Console shows messages from the browser or the test. Network lets you inspect the requests from that run. Errors gathers failure messages, and Attachments holds files added to the results. Now find the eye beside a test in the list. Turn it on to watch that test. When you change the selected test and save, it runs again. You can compare the new result with what you expected, without reaching for the play button after every edit. Start with just the test you're editing. If you have two related tests, turn on both eyes. The eye at the top of the sidebar can watch the whole list.

### A6

Here's the UI mode guide and one detail that's easy to miss. If a project relies on a separate setup project, run the setup tests first in UI mode. Otherwise the dependent test may start without what it needs. In this Orderly file, sign in happens before each test, so you can actually see where that preparation comes from. We've followed one action through the runner. Now let's open the editor and see which four questions the customer tests ask, and which two carry tags.

## Part C

Record each passage as a separate clip for the course editor.

### c01

All four tests live in the Customers group. Before each one, the shared hook signs in with the demo administrator and opens the customer list. That's why each test can start from that page.

### c02

The first test carries the smoke tag. It reads the Showing message and checks the complete text. On this list of sample customers the first page shows one through ten out of sixty customers.

### c03

The second test fills the search field using its label. Then it finds the table by its role and by the name Customers, so the next lookup is scoped to that table.

### c04

Inside the table, the test looks for the link with the expected customer's name and checks that it's visible. It doesn't count the search results or require that there's just one.

### c05

The third test has the filters tag. It selects Lead in the Status field, then checks the count message again. The expected first page still shows ten entries, but the matching total is now twelve.

### c06

The last test clicks the Next button. It checks for the text Page two of six, so changing the page is part of the expected outcome.

### c07

Now run these four tests. The course notes record four passes for this file. The two tags are on the list and status tests. The search and pagination tests can still be picked directly by name.

### c08

For watch mode, use the eye beside the search test. The notes describe editing its expected link in a working copy and saving it. That edit is part of the demonstration. The four tests we just read are the original lesson.

## Part D

Remember how to find one moment in a fast test. Narrow the list, run the test you need, and pick an action on its timeline. Read Before and After together to see what changed. If the pictures leave a question, open the panel that can answer it. Source for the line, Log for what the action did, Network for a request. The eye switches on watch mode, so your next edit can run the test again. And if another project supplies your setup, run that first in UI mode. For a closer look at a single page state, you can pop its snapshot into a window of its own. Choose one eye when one test is enough. The eye above the list watches them all. Next time the customer table flashes past, you can go back to the click instead of trying to catch it live. Thanks for watching, and I'll see you in the next one.
