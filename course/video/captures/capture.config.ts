// Captures of Playwright's own tool UIs (HTML report, trace viewer, UI mode) for the code walks: the browser part of a
// walk's run step is the real tool, recorded, never a drawing.
//
// One test per lecture: captures/<id>/capture.spec.ts (helpers in lib.ts). It runs the lesson's real commands from
// the repo root, starts the tool's server (show-report / show-trace --port), and walks the UI in "beats". Recorded by
// course/video/worker/worker.py with no change to the worker: the walk's spec.json says
//   "record": {"config": "course/video/captures/capture.config.ts", "args": ["<id>/"], "cmd": "<shown command>"}
// and the worker's wrapper adds video (1280x720), slowMo 500, the json results and its output folder.
// Next to run.mp4 the capture writes <name>-terminal.txt (real output; point the walk's runs.<name>.terminal at it)
// and capture-marks.json; a run step says "beat": "<name>" and tools/codewalk.py starts it at that beat.
//
// Add a lecture: copy a capture.spec.ts, keep the narration to what each beat shows, run it locally with a wrapper
// like the worker's, then on a worker. Needs Orderly on http://localhost:4100. Not in the course suite (root testMatch).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  workers: 1,
  // A capture first runs the lesson's tests itself, then walks the tool slowly.
  timeout: 6 * 60 * 1000,
  reporter: 'list',
  projects: [
    {
      name: 'capture',
      // A missing element fails in 20 s instead of waiting out the test timeout.
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 }, actionTimeout: 20_000 },
    },
  ],
});
