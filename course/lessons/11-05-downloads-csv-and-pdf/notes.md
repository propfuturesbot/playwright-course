# 11.5 Downloads: CSV and PDF

- **Type:** demo
- **Code:** `downloads.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A download is an event, not a page change. The customers page's "Export CSV": create the promise with
`page.waitForEvent('download')` (no `await`), click, then await it; check `download.suggestedFilename()`; save it
with `download.saveAs()` into the test's own output folder (`testInfo.outputPath()`), attach it to the report with
`testInfo.attach()`, read it with Node and compare it with the table (header line, 60 data rows, the first row is
"Avery Abbot" in both). Then the order page's "Download PDF": the file name `invoice-ORD-1022.pdf` and a size above
zero.

## Commands on camera

```sh
npx playwright test downloads.spec.ts
npx playwright test downloads.spec.ts --ui
```

Real result of the first command on 2026-12-10: `2 passed`. The PDF served for `ord_022` was 1189 bytes (checked
with a direct request the same day). The `--ui` run, with the CSV attachment, is interactive and was not run here.

Files are saved under `test-results/` (the test's output folder), never in the repository.

## Deliberate failure

Awaiting the download before the click. Edit `downloads.spec.ts` (do not commit it), then run
`npx playwright test downloads.spec.ts -g "export the customers"`:

- old text:

  ```ts
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const download = await downloadPromise;
  ```

- new text:

  ```ts
    const download = await page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
  ```

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path). The test waits for a download that only
the next line would start, until the 30 s test timeout:

```text
    Test timeout of 30000ms exceeded.

    Error: page.waitForEvent: Test timeout of 30000ms exceeded.
    =========================== logs ===========================
    waiting for event "download"
    ============================================================

      14 |
      15 |   // Ready first, then click. Note: no await yet.
    > 16 |   const download = await page.waitForEvent('download');
         |                               ^
      17 |   await page.getByRole('button', { name: 'Export CSV' }).click();
```

## VERIFY

- Resolved (outline VERIFY "exact file names"): `customers.csv` (the app saves the export under that name, and the
  API sends `Content-Disposition: attachment; filename="customers.csv"`) and `invoice-ORD-1022.pdf` (the link's
  `download` attribute). CSV columns `id,name,email,phone,company,country,status,tier,createdAt`, CRLF line ends
  (`app/server/CONTRACT-NOTES.md`); the real file had 61 lines.
- Resolved: Download API page, read on 2026-12-10: "All the downloaded files belonging to the browser context are
  deleted when the browser context is closed"; `saveAs` copies the file; `suggestedFilename` "is typically computed
  by the browser from the Content-Disposition response header or the download attribute". `testInfo.outputPath()`
  and `testInfo.attach(name, { path })` are on the TestInfo API page.
- Resolved: the PDF check stays at name and size, as the outline asks; reading PDF text needs a library that is not
  part of this course yet.
- Open: the CSV export comes from a `fetch` and a Blob in the page (not a plain link). The download event behaves
  the same; worth one sentence on camera.
