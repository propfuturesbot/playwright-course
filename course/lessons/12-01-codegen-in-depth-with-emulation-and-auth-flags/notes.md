# 12.1 Codegen in depth, with emulation and auth flags

- **Type:** demo
- **Code:** `create-customer.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Recording "create a customer" on Orderly with `npx playwright codegen`, adding assertions from the toolbar
('assert visibility', 'assert text', 'assert value'), then the flags that record as another device, theme, time
zone, place or language, and the two flags that save and reuse a signed-in session. The recording is a draft:
`create-customer.spec.ts` is where the cleaned-up test ends (sign-in through the course helper in a fresh
workspace, one clear test name, and a check that the save worked). The recorded draft itself is captured at
recording time.

## Commands on camera

The flags below were copied from the real `npx playwright codegen --help` of 1.66.0 on 2026-12-10 (pasted in full
under VERIFY). Orderly must be running on port 4100.

```sh
npx playwright codegen http://localhost:4100/login
npx playwright codegen --device="iPhone 13" http://localhost:4100/login
npx playwright codegen --viewport-size="800,600" http://localhost:4100/login
npx playwright codegen --color-scheme=dark http://localhost:4100/login
npx playwright codegen --timezone="Europe/Rome" --geolocation="41.890221,12.492348" --lang="it-IT" http://localhost:4100/login
npx playwright codegen --save-storage=playwright/.auth/codegen.json http://localhost:4100/login
npx playwright codegen --load-storage=playwright/.auth/codegen.json http://localhost:4100/customers/new
npx playwright test create-customer.spec.ts
```

- Real result of the last command on 2026-12-10: `1 passed`.
- The codegen commands open a browser and the Inspector and wait for a person; they were not run here.
  TODO(recording): the recorded code, the Inspector window and the toolbar assertions.
- `--user-data-dir` and `--http-credentials` are named, not demonstrated. Orderly has no HTTP Basic auth.
- `"iPhone 13"` is a key of `devices` in 1.66.0 (checked with `require('@playwright/test').devices`).

Recording plan: sign in on the codegen browser with a workspace of your own (sign up on `/signup`), not with the
shared demo admin, because saving a customer changes data. Then: Customers, New customer, fill Name, Email and
Company, Save, and 'assert visibility' on the new heading.

## Deliberate failure

None.

## VERIFY

- Resolved: `--viewport-size` is the real flag name. The docs text says "`--viewport`" but `codegen --help` on
  1.66.0 lists only `--viewport-size <size>`. Help text pasted below.
- Resolved: the storage file path. `playwright/.auth/` is in the repository's `.gitignore`, so
  `playwright/.auth/codegen.json` is not committed. The file holds a session cookie: never commit or share it.
- Resolved: the labels in the spec come from the running app: heading "New customer", textboxes "Name", "Email",
  "Company", button "Save", and the toast "Customer saved" in the status region "Notifications".
- Open: whether codegen on 1.66.0 records `getByLabel` or `getByRole('textbox', ...)` for the Orderly fields, and
  what it records for the Country combobox. TODO(recording).
- Open: the codegen setting that auto-generates `toBeVisible()` assertions (release notes 1.55) was not looked at.

`npx playwright codegen --help`, Playwright 1.66.0, 2026-12-10:

```text
Usage: npx playwright codegen [options] [url]

open page and generate code for user actions

Options:
  -o, --output <file name>             saves the generated script to a file
  --target <language>                  language to generate, one of javascript,
                                       playwright-test, python, python-async,
                                       python-pytest, csharp, csharp-mstest,
                                       csharp-nunit, csharp-xunit, java,
                                       java-junit (default: "playwright-test")
  --test-id-attribute <attributeName>  use the specified attribute to generate
                                       data test ID selectors
  -b, --browser <browserType>          browser to use, one of cr, chromium, ff,
                                       firefox, wk, webkit (default: "chromium")
  --block-service-workers              block service workers
  --channel <channel>                  Chromium distribution channel, "chrome",
                                       "chrome-beta", "msedge-dev", etc
  --color-scheme <scheme>              emulate preferred color scheme, "light"
                                       or "dark"
  --device <deviceName>                emulate device, for example  "iPhone 11"
  --geolocation <coordinates>          specify geolocation coordinates, for
                                       example "37.819722,-122.478611"
  --http-credentials <credentials>     specify HTTP authentication credentials
                                       as "username:password", for example
                                       --http-credentials="admin:secret"
  --ignore-https-errors                ignore https errors
  --load-storage <filename>            load context storage state from the file,
                                       previously saved with --save-storage
  --lang <language>                    specify language / locale, for example
                                       "en-GB"
  --proxy-server <proxy>               specify proxy server, for example
                                       "http://myproxy:3128",
                                       "http://user:password@myproxy:3128" or
                                       "socks5://myproxy:8080"
  --proxy-bypass <bypass>              comma-separated domains to bypass proxy,
                                       for example
                                       ".com,chromium.org,.domain.com"
  --save-har <filename>                save HAR file with all network activity
                                       at the end
  --save-har-glob <glob pattern>       filter entries in the HAR by matching url
                                       against this glob pattern
  --save-storage <filename>            save context storage state at the end,
                                       for later use with --load-storage
  --timezone <time zone>               time zone to emulate, for example
                                       "Europe/Rome"
  --timeout <timeout>                  timeout for Playwright actions in
                                       milliseconds, no timeout by default
  --user-agent <ua string>             specify user agent string
  --user-data-dir <directory>          use the specified user data directory
                                       instead of a new context
  --viewport-size <size>               specify browser viewport size in pixels,
                                       for example "1280, 720"
  -h, --help                           display help for command

  Examples:

    $ codegen
    $ codegen --target=python
    $ codegen -b webkit https://example.com
```
