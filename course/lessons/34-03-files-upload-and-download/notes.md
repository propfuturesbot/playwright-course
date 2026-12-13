# 34.3 Files: upload and download

- **Type:** demo
- **Code:** `files.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Checking what is inside a file, not only that one arrived. The first test uploads a text file built in memory
(`setInputFiles` with `{ name, mimeType, buffer }`) on the customer's Files tab, then downloads it again with
`page.waitForEvent('download')` started before the click, saves it with `download.saveAs()` and compares the
content. The second test sends a file one byte over 2 MB and expects the size error. The third exports the
customers as CSV from `/customers`, attaches the file to the report and compares it byte for byte with
`GET /api/customers/export.csv`.

## Commands on camera

```sh
npx playwright test files.spec.ts --reporter=list
npx playwright show-report
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium, fresh Orderly, `…` is the lesson
path), then `VERIFY PASS`:

```text
$ npx playwright test course/lessons/34-03-files-upload-and-download --project=chromium --reporter=list
Running 3 tests using 3 workers
  ✓  3 [chromium] › …/files.spec.ts:62:3 › files › the CSV export has the same rows as the API (257ms)
  ✓  1 [chromium] › …/files.spec.ts:12:3 › files › an uploaded file downloads with the same content @smoke (299ms)
  ✓  2 [chromium] › …/files.spec.ts:46:3 › files › a file over 2 MB is refused (337ms)
  3 passed (1.1s)
```

The `show-report` runs were not made here: the trace and the report are opened and shown by a person. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: upload forms of `setInputFiles` (paths or `{ name, mimeType, buffer }`) in research/01-playwright-docs.md
  (Actions); the download pattern "const downloadPromise = page.waitForEvent('download'); await ...click(); const
  download = await downloadPromise;" and `download.saveAs()`, `download.suggestedFilename()` (Downloads);
  `testInfo.outputPath()` and `testInfo.attach()` (TestInfo methods).
- Resolved: the app's own texts: file input labelled "Add files", list "Attachments" with a "Download" link and
  "Remove" button per file, toast "File uploaded", error "scan.pdf is larger than 2 MB." (`role="alert"`), empty
  text "No files yet." (app/web/src/pages/CustomerDetail.tsx). The size check is in the browser
  (`2 * 1024 * 1024` bytes); the server has its own 2 MB limit (413 `file_too_large`).
- Resolved: the CSV columns `id,name,email,phone,company,country,status,tier,createdAt` and CRLF line ends
  (app/server/CONTRACT-NOTES.md), so 60 customers give 61 rows.
- Open: the outline mentions the invoice PDF; it is a separate download ("Download PDF" on `/orders/:id`) and is
  taught in 11.5, so it is left out here. DevTools Network capture of the CSV download is recording work.
