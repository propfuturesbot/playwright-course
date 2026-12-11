# Video production pipeline (proposal, 2026-12-11)

Status: proposed, not built. No AWS resource exists yet. Based on the 7.2 pilot (course/video/pilots/07-02), which the
owner approved as the method.

```mermaid
flowchart TB
  mac["Mac: Claude Code<br/>queue, fleet, review"] --> s3[("S3 bucket<br/>jobs, parts, films")]
  gh["GitHub repo<br/>lessons, specs, tools"] --> fleet
  sm["Secrets Manager<br/>ElevenLabs, Codex keys"] --> fleet
  s3 --> fleet
  subgraph fleet["EC2 fleet, terminated after each batch"]
    ex["Explainer workers x4-6<br/>Codex + Keyframes full-visual<br/>explanation, summary, voice"] --> st["Studio workers x8-10<br/>Orderly, Chrome, VS Code on Xvfb<br/>record, render, join, OCR"]
  end
  st --> s3
  s3 --> review["Review on the Mac<br/>checks, then watch"] --> udemy["Udemy upload<br/>from the owner's Chrome"]
```

## One lecture job

1. The Mac writes a job to S3: lecture id, the outline entry, the lesson folder, the git commit to build from.
2. An explainer worker (Codex in the Keyframes runtime, full-visual skill, its own subagents) makes part A
   (explanation with real captures) and part D (summary), and voices the code segment's lines. Same brief shape as
   course/video/pilots/07-02/CODEX-PROMPT.md.
3. A studio worker checks out the commit, starts Orderly, and records the real things under Xvfb: the full browser
   (then zoom in and out as camera moves), the test runs (full browser plus terminal), and stepping sessions (browser
   and VS Code side by side), per VISUAL-PLAN.md section 1b. It renders the code segment with course/video
   (byte-for-byte code check), joins A + code + D (tools/join.py, -16 LUFS), runs the OCR scan (Tesseract on Linux,
   one frame every 2 s) and writes the film, stills and a report to S3.
4. The Mac pulls the report: OCR clean, code check passed, run logged in docs/VERIFIED.md. The first three films of
   every new kind of lecture are watched end to end before bulk production continues.
5. Upload to Udemy from the owner's signed-in Chrome (chunked upload, as on the Mobilewright course). The owner presses
   "Submit for Review".

## Machines

- Base image built once: Ubuntu, Node 22, Chrome and Playwright browsers, ffmpeg, Xvfb, VS Code, Remotion,
  the Keyframes bundle, Codex CLI, Tesseract, whisper.cpp (Keyframes uses it off a Mac).
- c7i.2xlarge (8 vCPU, 16 GB, $0.357/h on demand on 2026-12-10). Account limit in us-east-1: 128 vCPUs, so at most
  15 such machines.
- Codex runs with its sandbox off, which is acceptable on a throwaway machine; on the Mac the sandbox kills Chrome.
- Sign-in: each worker gets Codex credentials the owner provides (`codex login --device-auth` done by the owner, or an
  API key the owner stores in Secrets Manager). The ElevenLabs key also lives only in Secrets Manager. Nothing is
  copied from the Mac.
- Every machine is terminated when its batch ends; a nightly check lists anything still running.

## Limits to check before scaling

- Codex rate limits for parallel sessions on the owner's plan: they cap the explainer workers, not EC2.
- ElevenLabs credits: the pilot used 5,299 credits for about 6 minutes of narration including two retakes, so 402
  lectures need roughly 2 million credits. Check the plan before bulk production.
- ElevenLabs concurrent request limit on the plan.
- Real screens on paid tools (BrowserStack, Sauce Labs, Datadog, TestRail) are recorded inside the trials the owner
  opens, with accounts blurred.
