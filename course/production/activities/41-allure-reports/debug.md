# Debugging session 41: The invoice that never reached the report

## The situation

The test opens order ORD-1040, downloads its invoice and attaches the PDF to the Allure report inside the "Download the invoice" step, as lecture 41.3 does with `allure.attachmentPath`. The download works, but the test fails inside that step with `ENOENT`, and the report gets no invoice. The file name in the error even looks right: `invoice-ORD-1040.pdf`.

## Your task

Run the test, read which step failed and which file Playwright tried to copy, and fix the attachment so the invoice is attached from a real file. Do not look at `fixed.spec.ts`. No Allure report is needed to see the bug: the runtime API attaches through Playwright, so the same error shows with the shared config's `list` reporter. (To see the invoice in Allure afterwards, run lecture 41.3's config and `npx allure generate`.)

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4256 npx playwright test -c course/production/activities 41-allure-reports/debug/broken.spec.ts
```

## Broken test

```ts
import { test, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';

// The invoice should appear in the Allure report, inside its step.
test('download the invoice of ORD-1040', async ({ page }) => {
  await allure.owner('Orders team');
  await allure.step('Open ORD-1040', async () => {
    await page.request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    await page.goto('/orders');
    await page.getByRole('link', { name: 'ORD-1040' }).click();
    await expect(
      page.getByRole('heading', { name: 'Order ORD-1040' }),
    ).toBeVisible();
  });

  await allure.step('Download the invoice', async () => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download PDF' }).click();
    const download = await downloadPromise;
    await allure.attachmentPath('invoice-ORD-1040.pdf',
      download.suggestedFilename(), { contentType: 'application/pdf' });
  });
});
```

## Hints

1. The failure title ends in `› Download the invoice`. `allure.step` shows up as a step; which line inside it failed?
2. What is `download.suggestedFilename()`: a path to a file on disk, or just a name?
3. Lecture 41.3 does two things with the download before it calls `allure.attachmentPath`. What are they?

## Questions

1. Why is the error `ENOENT ... copyfile 'invoice-ORD-1040.pdf'`, when the download clearly happened?
2. Where should the saved file live, and why `test.info().outputPath(...)`?
3. What is the difference between the first argument of `allure.attachmentPath` and the second?

## Solution

```ts
    const download = await downloadPromise;
    // Save the file first, then attach the saved file by its path.
    const file = test.info().outputPath('invoice.pdf');
    await download.saveAs(file);
    await allure.attachmentPath('invoice-ORD-1040.pdf', file, {
      contentType: 'application/pdf',
    });
```

`allure.attachmentPath(name, path, options)` attaches a file that already exists at `path`. The broken test passed `download.suggestedFilename()`, which is only the name the server proposes for the file, so Playwright tried to copy a file called `invoice-ORD-1040.pdf` from the folder the command ran in, and there was none. Lecture 41.3 saves the download first with `download.saveAs(file)` to `test.info().outputPath('invoice.pdf')`, then attaches that path with `contentType: 'application/pdf'`; the report then shows `invoice-ORD-1040.pdf` (application/pdf) under its step (Lecture 41.3). The first argument stays the name shown in the report.

## Answers to the questions

1. The download did happen, but nothing saved it under that name in the folder the command runs from. `suggestedFilename()` is a name, not a location, so the copy into the attachments folder found no such file.
2. In the test's own output folder: `test.info().outputPath('invoice.pdf')` gives a path that belongs to this test, as the lecture's code does (Lecture 41.3).
3. The first argument is the attachment's name in the report (`invoice-ORD-1040.pdf`); the second is the path of the file on disk that is attached (Lecture 41.3).

## Verified runs

2026-12-13, macOS, Playwright 1.66.0, `allure-js-commons` 3.16.0, Orderly started by the shared config on port 4256. (During verification `--output` pointed to a private folder, because several sessions shared the activities `test-results` folder; the attachments path in the error is shortened here.)

Broken (exit 1):

```text
Running 1 test using 1 worker

  ✘  1 course/production/activities/41-allure-reports/debug/broken.spec.ts:5:1 › download the invoice of ORD-1040 (294ms)

  1) course/production/activities/41-allure-reports/debug/broken.spec.ts:5:1 › download the invoice of ORD-1040 › Download the invoice

    Error: ENOENT: no such file or directory, copyfile 'invoice-ORD-1040.pdf' -> '.../41-allure-reports-debug-br-3b05a-oad-the-invoice-of-ORD-1040/attachments/invoice-ORD-1040-pdf-0f3e4402e7a6afd4181c1eb6ccb4d0f4bff24dad.pdf'

  1 failed
```

Fixed, `--repeat-each=3` (exit 0):

```text
Running 3 tests using 3 workers

  ✓  2 course/production/activities/41-allure-reports/debug/fixed.spec.ts:5:1 › download the invoice of ORD-1040 (303ms)
  ✓  3 course/production/activities/41-allure-reports/debug/fixed.spec.ts:5:1 › download the invoice of ORD-1040 (303ms)
  ✓  1 course/production/activities/41-allure-reports/debug/fixed.spec.ts:5:1 › download the invoice of ORD-1040 (304ms)

  3 passed (1.6s)
```
