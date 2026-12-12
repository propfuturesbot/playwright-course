# 11.8 · Screenshots and videos, the basics

## Part A

### A1

The Orderly dashboard looks wrong. A developer asks what you saw. Would you send a picture of everything on the screen, or just the table you're worried about? Open the dashboard with me. The sales table is our landmark. We'll take three different pictures, then use a recording to answer a different question. A single picture can't tell you what happened just before that moment. Think about the person opening your bug report. If the heading and the table are both visible, they can tell where they are. A picture of one row might hide that context.

### A2

Look at the bottom edge of the browser. A normal page screenshot stops there, just as your view does. A full page screenshot includes the rest of the scrollable page. Imagine lifting the bottom edge until the entire dashboard fits. For one small detail, you can go the other way. On the order page, the Line items table can have a picture all to itself. Notice that these are two different pages. The first pair comes from the dashboard. For the close view, the test actually visits an order and targets its table.

### A3

Now put a dashcam behind the windshield. It has to record the journey before it knows whether anything will go wrong. That's how our failure setting works. Playwright records each run. When a run passes, it discards that run's video. When a run fails, it keeps the video, even if a later retry passes. Video starts switched off unless you ask for it. Suppose the first attempt fails and the second succeeds. You can still go back to the first trip. Its outcome decided whether that recording was worth keeping.

### A4

Let's open the files this test actually writes. Here's the dashboard as it fit in the window. Here's the full page. And here's the order table by itself. That last file is also attached to the test report. Saving an image gives it a place on disk. Attaching it gives the person reading the report a way to find that exact image. That matters when you're handing the work over. The person who opens the report can inspect the line items without guessing which of three pictures you meant.

### A5

Now open the failed run in the report and play its video. For this demonstration the check looked for Sales by region. On screen, the heading says Sales report. The table's accessible name is Sales by category. The browser reached the dashboard. The expected table name never appeared. Watch how much of that you can see, then notice what the pixels leave out. They can't tell you which locator the test was trying. In the report, read the failed expectation alongside the movie. One names the missing target and the other shows the page the test reached. Together they explain the mismatch.

### A6

Here's the screenshot guide, and here's the video policy. There are seven choices. Off, on, first retry, every retry, failed runs, a failed initial run only, or failed runs plus every retry. The video becomes available after the page or its browser context closes. For debugging in continuous integration, start with a trace so you can inspect the actions. A retry is a later attempt at the same test. So recording only the first retry can miss what happened on the original attempt. Pick a policy that keeps the moment you need. Now let's open the editor and take those three pictures.

## Part C

Record each passage as a separate clip for the course editor.

### c01

Start at the top of the file. This setting applies to the tests here. Each run is recorded, and the recording is kept if that run fails.

### c02

Before the test, the sign in helper logs the page in with the Orderly demo account. Then we visit the dashboard and wait for the table called Sales by category to be visible.

### c03

For the first picture we ask the test for an output path and pass it to the page screenshot. That saves the part of the page that fits in the viewport.

### c04

The second call uses another output path and turns on full page. The subject is still the dashboard, but the picture now includes the whole scrollable page.

### c05

For the third, we open one particular order. This time the locator picks the table named Line items. We take the screenshot on that locator, so the rest of the order page stays outside the picture.

### c06

Now look at the loop. It asks the file system for the size of each file and checks that each is larger than zero. That's a check that the files contain data, not a comparison of their pixels.

### c07

Finally we attach the order table image to the report under the name order lines. The other two images were written to the output folder. This line only attaches the third.

### c08

Run the original test. The lesson's passing run produced all three images and kept no video. The failure recording you saw earlier came from a separate run with the expected table name deliberately changed.

## Part D

Remember the question behind the picture. For what was visible, take the window. For what was farther down, take the full page. For one table, capture that element and attach it where a developer can find it. To see the sequence, keep a recording of the failed run and open it after the page or context closes. When you need to know which action failed and what the page looked like at that step, reach for the trace. One last thought experiment. The dashboard test fails once and then passes on retry. With the policy we used, the original failed run's movie survives. That's exactly the evidence you'd want when the dashboard happens to look fine the second time around. Thanks for watching, and I'll see you in the next one.
