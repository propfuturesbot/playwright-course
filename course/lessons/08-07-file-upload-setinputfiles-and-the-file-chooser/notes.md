# 8.7 File upload: `setInputFiles` and the file chooser

- **Type:** demo
- **Code:** `upload.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

On a customer's Files tab (own workspace, because uploads are saved): `setInputFiles()` with one path, with an array
of two paths, and with an in-memory `{ name, mimeType, buffer }` file of 3 MB that triggers the "larger than 2 MB"
error. On `/playground/inputs`: the file chooser pattern (start `page.waitForEvent('filechooser')`, click, await,
`fileChooser.setFiles()`), then `setInputFiles([])` to clear the input. The two sample files are in `files/`.

## Commands on camera

```sh
npx playwright test upload.spec.ts
npx playwright test upload.spec.ts --ui
```

Real result on 2026-12-10: `2 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: `setInputFiles` with a path, an array, `[]` to clear and `{ name, mimeType, buffer }`, relative paths
  resolving from the current working directory (so the spec builds absolute paths with `__dirname`), and the
  `page.waitForEvent('filechooser')` then `fileChooser.setFiles()` pattern are on the Actions guide.
  `setInputFiles` runs no actionability checks (actionability page).
- Resolved: names from the running app: tab "Files", field "Add files" (multiple, 5 files and 2 MB each), list
  "Attachments" (2 seeded files, so 5 after uploading 1 and then 2), alert "scan.pdf is larger than 2 MB.";
  on `/playground/inputs` the file input "Upload a document" and test id `input-summary`.
- Open (app gap): Orderly has no avatar button that creates its file input on click. The chooser is shown on a plain
  file input, which also fires the `filechooser` event when clicked.
