# 23.2 Baselines per platform: why CI and Docker must match

- **Type:** demo
- **Code:** `sign-in.spec.ts`, `platform.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The lesson config sets `snapshotPathTemplate` to `{testDir}/baselines/{arg}-{projectName}-{platform}{ext}`, so the
platform is in every file name. A run on macOS writes `baselines/sign-in-chromium-darwin.png`. The same test in the
Playwright Docker image whose tag matches the installed package (`mcr.microsoft.com/playwright:v1.66.0-noble`)
fails on a missing Linux baseline, writes `sign-in-chromium-linux.png`, and passes on the next run. Copying the Mac
image over the Linux name shows why: 56761 pixels (7 %) differ for the same page.

## Commands on camera

From the repository root, Orderly running on the host for the Docker commands (`npm run app`):

```sh
npx playwright test -c course/lessons/23-02-baselines-per-platform-why-ci-and-docker-must-match/platform.config.ts
docker run --rm --ipc=host -v "$PWD":/work -w /work -e ORDERLY_URL=http://host.docker.internal:4100 mcr.microsoft.com/playwright:v1.66.0-noble npx playwright test -c course/lessons/23-02-baselines-per-platform-why-ci-and-docker-must-match/platform.config.ts
```

Real results on 2026-12-12 (each under the port-4100 lock):

- macOS, first run: 1 failed, `A snapshot doesn't exist at …/baselines/sign-in-chromium-darwin.png, writing actual.`;
  second run `1 passed (766ms)`.
- Docker, first run: 1 failed,
  `Error: A snapshot doesn't exist at /work/course/lessons/23-02-…/baselines/sign-in-chromium-linux.png, writing actual.`
- Docker, second run: `1 passed (367ms)`.
- The repo config (verify-lesson) stores its own baseline in the default `sign-in.spec.ts-snapshots/` folder:
  `1 passed (854ms)`, VERIFY PASS.

## Deliberate failure

The Mac baseline used on Linux (do not commit): copy `baselines/sign-in-chromium-darwin.png` over
`baselines/sign-in-chromium-linux.png`, then run the Docker command. Real output on 2026-12-12:

```text
    Error: expect(page).toHaveScreenshot(expected) failed
      56761 pixels (ratio 0.07 of all image pixels) are different.
```

## VERIFY

- Resolved: `snapshotPathTemplate` tokens `{testDir}`, `{arg}`, `{projectName}`, `{platform}` (= `process.platform`),
  `{ext}` in the installed 1.66.0 `test.d.ts`.
- Resolved: Docker image `mcr.microsoft.com/playwright:v<version>-noble`, "The Playwright package/dependency is not
  included in the image", `--ipc=host` recommended (research, Docker). The repo's own `node_modules` (1.66.0) ran
  inside the image unchanged.
- Resolved: the container reaches Orderly on the host at `host.docker.internal` (Docker Desktop on macOS); the
  config's `webServer` then reuses that server (`reuseExistingServer: true`, `url` built from `ORDERLY_URL`).
- Open: on a Linux CI machine `host.docker.internal` may need `--add-host`; not checked.
- Open: the gallery page is not built; the sign-in page stands in.

## Linux baselines

The `-linux` files in `sign-in.spec.ts-snapshots/` (the repo config's default location, used by CI) were written on
2026-12-13 in `mcr.microsoft.com/playwright:v1.66.0-noble` (the repo's own `node_modules`, one `chromium` project
with Desktop Chrome) against a fresh Orderly (in-memory database, seed date 2026-01-15) with
`--update-snapshots=missing`; a second run in the same image passed against them.
