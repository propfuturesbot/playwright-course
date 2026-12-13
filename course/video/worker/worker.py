#!/usr/bin/env python3
"""Make one lecture film on a course video worker, unattended. Called by run-lecture.sh.

    python3 worker.py 07-03              # or 7.3
    python3 worker.py 07-03 --reuse      # keep the lecture's earlier outputs; skip Codex if its deliverables exist
    python3 worker.py 07-03 --no-upload  # everything except the S3 upload
    python3 worker.py 07-03 --dry        # stop after the brief (pull, secrets, Orderly, record, brief); no upload
    python3 worker.py 07-03 --cs         # CourseSmith mode: no Codex. The explanation comes from CourseSmith
                                         # (s3://<bucket>/lectures/<id>/cs/explain.mp4 + cs.json {"cut", "transcript"}),
                                         # the code walk from the repo's lectures/<id>-code/spec.json + narration.json
                                         # (its last step says the closing line); the worker voices, records, renders, joins.

Stages (each timed into check/report.json):
  pull      git pull (rebuilds Orderly's web app when app/ changed)
  secrets   newest Codex sign-in -> ~/.codex/auth.json, ElevenLabs key -> <keyframes>/.env.local (both mode 600)
  orderly   Orderly on :4100 (ORDERLY_DB=:memory:, ORDERLY_SEED_DATE=2026-01-15), waits for /api/health; Xvfb :99
  record    lectures with lesson code: one real run of the lesson (video on, slowMo 500) -> run/run.mp4 + terminal
  brief     BRIEF-TEMPLATE.md filled for this lecture -> brief.md
  codex     codex exec in the Keyframes folder; usage limit -> state codex-limit, bad sign-in -> codex-auth
  render    code segment (tools/codewalk.py, byte-for-byte check) and the join (tools/join.py, -16 LUFS)
  checks    code check, OCR every 2 s outside the code segment, loudness, format, closing line
  upload    film, parts, stills, transcript, sources, reports, Codex's final message -> s3://<bucket>/lectures/<id>/

Exit codes: 0 done, 1 failed, 75 codex-limit, 76 codex-auth (run-queue.sh stops on 75 and 76).
Secrets are never printed or logged; the Codex sign-in is written back to Secrets Manager only when Codex refreshed it.
"""
import concurrent.futures as cf
import datetime as dt
import hashlib, json, os, re, shutil, signal, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path

HOME = Path.home()
REPO = Path(os.environ.get("COURSE_REPO", HOME / "playwright-course"))
BUNDLE = Path(os.environ.get("KEYFRAMES_DIR", HOME / "keyframes"))
BUCKET = os.environ.get("BUCKET", "course-video-830749667050")
REGION = os.environ.get("AWS_REGION", "us-east-1")
SECRET_CODEX = os.environ.get("SECRET_CODEX", "course/codex-auth")
SECRET_ELEVEN = os.environ.get("SECRET_ELEVEN", "course/elevenlabs")  # {"ELEVENLABS_API_KEY"}; voice: tej_voice.py
CODEX_TIMEOUT = int(os.environ.get("CODEX_TIMEOUT", 4 * 3600))
PORT, DISPLAY = 4100, ":99"
VIDEO = REPO / "course" / "video"
WORKER = VIDEO / "worker"
AUTH = HOME / ".codex" / "auth.json"
ENVFILE = BUNDLE / ".env.local"
CLOSING = "Thanks for watching, and I'll see you in the next one."
CODE_LIKE = re.compile(r"[{}]|;|=>|\$ |\bnpx\b|\bnpm\b|\.sh\b|\bconst\b|\bawait\b|\bimport\b|==|\b[A-Za-z_][A-Za-z0-9_]*\(")
# CourseSmith mode: the captions are the narration, so plain words (import, await) are fine; flag only code symbols.
CODE_STRICT = re.compile(r"[{}]|=>|\b[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z_][A-Za-z0-9_]*\(")
LIMIT_RE = re.compile(r"usage limit|rate.?limit|too many requests|\b429\b|quota|try again (at|in|later)", re.I)
AUTH_RE = re.compile(r"\b401\b|unauthori[sz]ed|refresh.?token|log ?in again|sign ?in again|(token|session|credentials?) (has )?(expired|invalid|revoked)|invalid_grant|not (logged|signed) in|please (log|sign) ?in", re.I)


class Stop(Exception):
    def __init__(self, state, reason, code):
        super().__init__(reason)
        self.state, self.reason, self.code = state, reason, code


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def norm_id(raw: str) -> str:
    m = re.fullmatch(r"(\d+)[.-](\d+)", raw.strip())
    if not m:
        sys.exit(f"worker: lecture id must look like 07-03 or 7.3, got {raw!r}")
    return f"{int(m[1]):02d}-{int(m[2]):02d}"


class Job:
    def __init__(self, lid, reuse, upload, dry=False, cs=False):
        self.lid, self.reuse, self.upload, self.dry, self.cs = lid, reuse, upload and not dry, dry, cs
        self.num = ".".join(str(int(x)) for x in lid.split("-"))
        self.out = VIDEO / "lectures" / lid
        self.code_dir = VIDEO / "lectures" / f"{lid}-code"
        self.times, self.checks, self.notes = {}, {}, []
        self.procs = []
        self.state = "running"
        self.instance = instance_id()
        self.started = now()
        self.t0 = time.time()
        self.usage = {}
        self.log_f = None

    # ---- logging and status -------------------------------------------------------------------------------
    def log(self, msg):
        line = f"[{dt.datetime.now().strftime('%H:%M:%S')}] {msg}"
        print(line, flush=True)
        if self.log_f:
            self.log_f.write(line + "\n")
            self.log_f.flush()

    def status(self, state, reason=""):
        self.state = state
        body = {"lecture": self.lid, "state": state, "reason": reason, "instance": self.instance,
                "started": self.started, "updated": now()}
        if state == "done":
            body["film"] = f"s3://{BUCKET}/lectures/{self.lid}/{self.lid}.mp4"
        (self.out / "status.json").write_text(json.dumps(body, indent=1) + "\n")
        if self.upload:
            aws("s3", "cp", str(self.out / "status.json"), f"s3://{BUCKET}/lectures/{self.lid}/status.json", "--only-show-errors")

    def stage(self, name):
        job = self

        class T:
            def __enter__(self):
                self.t = time.time()
                job.log(f"== {name}")

            def __exit__(self, *exc):
                job.times[name] = round(time.time() - self.t, 1)
                job.log(f"== {name} took {job.times[name]:.0f} s")

        return T()

    # ---- stages -------------------------------------------------------------------------------------------
    def pull(self):
        old = git("rev-parse", "HEAD")
        r = subprocess.run(["git", "pull", "--ff-only", "-q"], cwd=REPO, capture_output=True, text=True)
        if r.returncode:
            self.notes.append("git pull failed (local changes or no network); built from the current checkout")
            self.log("git pull failed: " + (r.stderr.strip().splitlines() or ["?"])[-1])
        new = git("rev-parse", "HEAD")
        self.commit = new
        changed = git("diff", "--name-only", old, new).splitlines() if old != new else []
        if any(p.startswith("app/") for p in changed):
            self.log("app/ changed: npm ci and rebuilding Orderly's web app")
            run(["npm", "ci", "--no-audit", "--no-fund"], cwd=REPO / "app")
            shutil.rmtree(REPO / "app" / "web" / "dist", ignore_errors=True)
        # qrun.sh pulls before this runs, so `changed` can miss a new lock file: compare the lock file with a stamp
        # written after the last npm ci instead.
        # app/ too: Orderly's own dependencies change with its features (ws, 2026-12-13), and its web app is rebuilt.
        for sub in ("", "app", "course/video"):
            lock, stamp = REPO / sub / "package-lock.json", REPO / sub / "node_modules" / ".course-lock-sha"
            if lock.exists() and (not stamp.exists() or stamp.read_text().strip() != sha(lock)):
                self.log(f"{sub or 'repo root'}: package-lock.json is not what node_modules was installed from: npm ci")
                run(["npm", "ci", "--no-audit", "--no-fund"], cwd=REPO / sub)
                if sub == "app":
                    shutil.rmtree(REPO / "app" / "web" / "dist", ignore_errors=True)
                stamp.write_text(sha(lock) + "\n")
        self.log(f"repo at {new[:10]}{' (dirty)' if git('status', '--porcelain', '--untracked-files=no') else ''}")

    def secrets(self):
        auth = ""
        if not self.cs:
            auth = get_secret(SECRET_CODEX)
            write_private(AUTH, auth)
            self.auth_sha = sha(AUTH)
        key = json.loads(get_secret(SECRET_ELEVEN))["ELEVENLABS_API_KEY"]
        write_private(ENVFILE, f"ELEVENLABS_API_KEY={key}\n")  # the only key in the env file
        self.eleven_before = eleven_used(key)
        del key, auth
        self.log("secrets fetched (" + ("" if self.cs else "Codex sign-in, ") + "ElevenLabs key)")

    def services(self):
        if not Path(f"/tmp/.X{DISPLAY[1:]}-lock").exists():
            self.spawn(["Xvfb", DISPLAY, "-screen", "0", "1920x1080x24", "-nolisten", "tcp"], self.out / "logs" / "xvfb.log")
        env = dict(os.environ, PORT=str(PORT), ORDERLY_DB=":memory:", ORDERLY_SEED_DATE="2026-01-15")
        self.spawn(["npm", "start"], self.out / "logs" / "orderly.log", cwd=REPO / "app", env=env)
        for _ in range(300):
            try:
                with urllib.request.urlopen(f"http://localhost:{PORT}/api/health", timeout=2) as r:
                    if r.status == 200:
                        self.log(f"Orderly up: {r.read().decode()[:80]}")
                        return
            except Exception:
                time.sleep(1)
        raise Stop("failed", "Orderly did not answer /api/health within 300 s", 1)

    def lesson(self):
        dirs = sorted((REPO / "course" / "lessons").glob(f"{self.lid}-*/"))
        self.lesson_dir = dirs[0] if dirs else None
        self.specs = sorted(self.lesson_dir.glob("*.spec.ts")) if self.lesson_dir else []
        if self.specs:
            return True
        # Lessons whose tests are not top-level *.spec.ts (*.test.ts, *.api.ts, tests/<feature>/...) still have
        # code when their walk records with the lesson's own config.
        spec_file = self.code_dir / "spec.json"
        if self.cs and self.lesson_dir and spec_file.exists():
            return bool((json.loads(spec_file.read_text()).get("record") or {}).get("config"))
        return False

    def record(self):
        run_dir = self.out / "run"
        shutil.rmtree(run_dir, ignore_errors=True)
        run_dir.mkdir(parents=True)
        cfg = run_dir / "record.config.ts"
        rec = {}
        spec_file = self.code_dir / "spec.json"
        if self.cs and spec_file.exists():
            rec = json.loads(spec_file.read_text()).get("record") or {}
        wrapper = None
        if rec.get("config"):
            # Record with the LESSON's own config: a wrapper next to it (so its relative paths still work) adds
            # video, slowMo, the json results and our output folder to every project; removed after the run.
            lesson_cfg = REPO / rec["config"]
            wrapper = lesson_cfg.parent / ".record.config.ts"
            wrapper.write_text(LESSON_WRAPPER.format(base="./" + lesson_cfg.stem, json_out=run_dir / "results.json",
                                                     out=run_dir / "results"))
            cmd = ["npx", "playwright", "test", "-c", str(wrapper.relative_to(REPO)), *rec.get("args", [])]
            shown = rec.get("cmd") or " ".join(["npx playwright test -c", rec["config"], *rec.get("args", [])])
        else:
            cfg.write_text(RECORD_CONFIG.format(lid=self.lid, test_dir=os.path.relpath(self.lesson_dir, run_dir),
                                                json_out=run_dir / "results.json", port=PORT))
            cmd = ["npx", "playwright", "test", "-c", str(cfg.relative_to(REPO))]
            shown = " ".join(cmd)
        env = {k: v for k, v in os.environ.items() if k not in ("CI", "FORCE_COLOR")}
        env.update(FORCE_COLOR="0", DISPLAY=DISPLAY, **rec.get("env", {}))
        try:
            r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, env=env)
        finally:
            if wrapper and wrapper.exists():
                wrapper.unlink()
        if rec.get("expect_fail"):
            self.checks["run_passed"] = r.returncode != 0  # a lecture whose run is meant to show a failure
        (run_dir / "run-terminal.txt").write_text(shown + "\n" + r.stdout)
        (run_dir / "stderr.txt").write_text(r.stderr)
        self.checks.setdefault("run_passed", r.returncode == 0)
        self.log(f"run exit {r.returncode}: " + " / ".join(l.strip() for l in r.stdout.splitlines() if re.search(r"passed|failed|flaky", l)))
        # One video per test: join them in the order they ran.
        res = json.loads((run_dir / "results.json").read_text())
        tests = []

        def walk(suite):
            for s in suite.get("suites", []):
                walk(s)
            for spec in suite.get("specs", []):
                for t in spec.get("tests", []):
                    for rr in t.get("results", []):
                        vids = [a["path"] for a in rr.get("attachments", []) if a.get("name") == "video" and a.get("path")]
                        if vids:
                            tests.append({"title": spec["title"], "file": spec.get("file"), "line": spec.get("line"),
                                          "status": rr.get("status"), "startTime": rr.get("startTime"), "video": vids[0]})

        for s in res.get("suites", []):
            walk(s)
        tests.sort(key=lambda t: t["startTime"] or "")
        if not tests:
            if not self.cs:
                raise Stop("failed", "the run produced no video", 1)
            # API-only tests (request fixture) or a test that launches its own browser: no page video. The code walk
            # shows the real terminal; the browser area is a plain dark frame.
            run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x1e1e1e:s=1280x720:r=30:d=4",
                 "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(run_dir / "run.mp4")])
            (run_dir / "run-index.json").write_text(json.dumps({"video": "run.mp4", "size": [1280, 720], "fps": 30, "tests": []}) + "\n")
            self.notes.append("the run opened no browser page (API-only or own browser): plain frame beside the terminal")
            self.log("run.mp4: no page video, 4 s plain frame")
            return
        inputs, chains = [], []
        for i, t in enumerate(tests):
            inputs += ["-i", t["video"]]
            chains.append(f"[{i}:v]fps=30,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1[v{i}]")
        fc = ";".join(chains) + ";" + "".join(f"[v{i}]" for i in range(len(tests))) + f"concat=n={len(tests)}:v=1:a=0[v]"
        run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-crf", "16",
             "-pix_fmt", "yuv420p", str(run_dir / "run.mp4")])
        at = 0.0
        index = []
        for t in tests:
            d = duration(Path(t["video"]))
            index.append({"test": t["title"], "file": t["file"], "line": t["line"], "status": t["status"], "start": round(at, 2), "duration": round(d, 2)})
            at += d
        (run_dir / "run-index.json").write_text(json.dumps({"video": "run.mp4", "size": [1280, 720], "fps": 30, "tests": index}, indent=1) + "\n")
        self.log(f"run.mp4: {len(tests)} test videos, {at:.1f} s")

    def brief(self, has_code):
        entry, title, outline_file = outline_entry(self.num)
        length = (re.search(r"\*\*Length:\*\*\s*([\d.]+)\s*min", entry) or [None, "6"])[1]
        tpl = (WORKER / "BRIEF-TEMPLATE.md").read_text()
        keep, drop = ("CODE", "NOCODE") if has_code else ("NOCODE", "CODE")
        tpl = re.sub(rf"<!-- IF {drop} -->.*?<!-- END {drop} -->\n?", "", tpl, flags=re.S)
        tpl = re.sub(rf"<!-- (IF|END) {keep} -->\n?", "", tpl)
        rel = lambda p: str(p.relative_to(VIDEO))
        if has_code:
            files = ", ".join(str(p) for p in sorted(self.lesson_dir.iterdir()) if p.is_file())
            lesson = f"The lesson's real code is in {self.lesson_dir}/ ({files}). Read the spec and notes.md before anything else."
            code_from = " or ".join(str(p.relative_to(REPO)) for p in self.specs)
            run_info = (f"{self.out}/run/run.mp4 (1280x720, 30 fps, the tests' videos joined in run order, slowMo 500), "
                        f"{self.out}/run/run-terminal.txt (the terminal of the same run, command line first), "
                        f"{self.out}/run/run-index.json (each test's start second in run.mp4). Use \"video\": \"{rel(self.out)}/run/run.mp4\" "
                        f"and \"terminal\": \"{rel(self.out)}/run/run-terminal.txt\" with \"cmd\" = the first line of run-terminal.txt.")
            deliver = ("- part-a.mp4 (explanation including the real captures, ending on a spoken transition into the code) and part-d.mp4 "
                       "(summary and the closing sentence), both 1920x1080, 30 fps, AAC 48 kHz, about -16 LUFS.\n"
                       f"- code-narration.json, voice/c01.mp3 ... (one per line), and {self.code_dir}/spec.json that renders without errors.")
            a_min = max(2, round(float(length) - 3))
        else:
            lesson = "This lecture has no lesson code folder: it is a concept lecture. Do not show or invent code."
            code_from = run_info = ""
            deliver = "- part-a.mp4: the whole lecture, 1920x1080, 30 fps, AAC 48 kHz, about -16 LUFS."
            a_min = length
        fill = {
            "NUM": self.num, "ID": self.lid, "TITLE": title, "LENGTH": f"about {length} minutes", "OUTLINE_FILE": str(outline_file),
            "OUTLINE_ENTRY": entry.strip(), "REPO": str(REPO), "BUNDLE": str(BUNDLE), "OUT": str(self.out),
            "CODE_DIR": str(self.code_dir), "CODE_DIR_NOTE": f" and {self.code_dir}/" if has_code else "",
            "LESSON_BLOCK": "\n" + lesson + "\n", "CODE_FROM": code_from, "RUN_INFO": run_info,
            "VOICE_REL": f"{rel(self.out)}/voice", "NARRATION_REL": f"{rel(self.out)}/code-narration.json",
            "DELIVERABLES": deliver, "A_MINUTES": str(a_min), "DISPLAY": DISPLAY,
            "WORKER": str(WORKER),
        }
        text = re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m[1]], tpl)
        (self.out / "brief.md").write_text(text)
        self.title = title
        self.log(f"brief: {len(text)} chars, {'code' if has_code else 'concept'} lecture \"{title}\"")
        return text

    def codex(self, brief):
        final = self.out / "codex-final.md"
        cmd = ["codex", "exec", "--dangerously-bypass-approvals-and-sandbox", "--skip-git-repo-check", "-C", str(BUNDLE),
               "--add-dir", str(REPO), "--json", "--output-last-message", str(final), "-"]
        env = dict(os.environ, DISPLAY=DISPLAY)
        jl = self.out / "logs" / "codex.jsonl"
        err = self.out / "logs" / "codex.stderr.txt"
        self.log("codex exec: " + " ".join(cmd[1:]))
        with open(jl, "w") as o, open(err, "w") as e:
            p = subprocess.Popen(cmd, cwd=BUNDLE, stdin=subprocess.PIPE, stdout=o, stderr=e, text=True, env=env, start_new_session=True)
            p.stdin.write(brief)
            p.stdin.close()
            try:
                code = p.wait(timeout=CODEX_TIMEOUT)
            except subprocess.TimeoutExpired:
                os.killpg(p.pid, signal.SIGTERM)
                code = "timeout"
        self.sync_auth()
        events, errors = [], []
        for line in jl.read_text(errors="replace").splitlines():
            try:
                ev = json.loads(line)
            except ValueError:
                continue
            events.append(ev)
            if ev.get("type") in ("error", "turn.failed"):
                errors.append(json.dumps(ev)[:600])
        self.usage["codex"] = codex_usage(events)
        failure_text = "\n".join(errors) + "\n" + err.read_text(errors="replace")[-4000:]
        self.log(f"codex exit {code}; usage {self.usage['codex']}")
        if code != 0 or errors:
            if AUTH_RE.search(failure_text):
                raise Stop("codex-auth", "Codex reports the sign-in is invalid or expired", 76)
            if LIMIT_RE.search(failure_text):
                raise Stop("codex-limit", "Codex hit a usage or rate limit", 75)
            if code != 0:
                raise Stop("failed", f"codex exec failed (exit {code}): " + (errors[-1] if errors else failure_text.strip()[-300:]), 1)

    def cs_inputs(self, has_code):
        """CourseSmith mode: fetch the explanation film, cut it, voice the code walk, write the transcript."""
        cs = self.out / "cs"
        cs.mkdir(exist_ok=True)
        src = f"s3://{BUCKET}/lectures/{self.lid}/cs"
        for name in ("explain.mp4", "cs.json"):
            r = subprocess.run(["aws", "s3", "cp", f"{src}/{name}", str(cs / name), "--only-show-errors"], capture_output=True, text=True)
            if r.returncode:
                raise Stop("failed", f"no {src}/{name}", 1)
        meta = json.loads((cs / "cs.json").read_text())
        cut, start = meta.get("cut"), float(meta.get("start") or 0)  # start: skip CourseSmith's own intro card
        # video_from: where the intro card's picture is gone (cs-card-end.py); the speech can start a little earlier,
        # so the first clean frame is held until then. Audio always starts at `start`.
        vfrom = max(start, float(meta.get("video_from") or start))
        hold = vfrom - start
        length = (float(cut) - start) if cut else None
        vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30"
        if hold > 0:
            vf += f",tpad=start_duration={hold:.3f}:start_mode=clone"
        if start:
            vf += ",fade=t=in:st=0:d=0.8"
        af = "aresample=48000,aformat=channel_layouts=stereo" + (",afade=t=in:d=0.2" if start else "")
        if length:
            af += f",afade=t=out:st={max(0, length - 0.25):.3f}:d=0.25"
        dur = ["-t", f"{length:.3f}"] if length else []
        src = str(cs / "explain.mp4")
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{vfrom:.3f}", "-i", src, "-ss", f"{start:.3f}", "-i", src,
             "-map", "0:v:0", "-map", "1:a:0", "-vf", vf, "-af", af, *dur,
             "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
             "-movflags", "+faststart", str(self.out / "part-a.mp4")])
        said = [meta.get("transcript", "").strip()]
        if has_code:
            for need in (self.code_dir / "spec.json", self.code_dir / "narration.json"):
                if not need.exists():
                    raise Stop("failed", f"missing {need.relative_to(REPO)} (written in the repo before the run)", 1)
            vdir = self.code_dir / "voice"
            vdir.mkdir(exist_ok=True)
            lines = json.loads((self.code_dir / "narration.json").read_text())["lines"]
            for ln in lines:
                mp3 = vdir / f"{ln['id']}.mp3"
                if not mp3.exists():
                    txt = cs / f"{ln['id']}.txt"
                    txt.write_text(ln["text"])
                    run(["python3", str(WORKER / "tej_voice.py"), "--text-file", str(txt), "--out", str(mp3)], log=self.out / "logs" / "voice.log")
                said.append(ln["text"])
            shutil.copy(self.code_dir / "narration.json", self.out / "code-narration.json")
        (self.out / "transcript.md").write_text(f"# {self.num}\n\n" + "\n\n".join(s for s in said if s) + "\n")
        self.title = meta.get("title", "")
        self.log(f"coursesmith: part-a {duration(self.out / 'part-a.mp4'):.1f} s (cut {cut}), {len(said) - 1} code lines voiced")

    def sync_auth(self):
        """Codex refreshes its ChatGPT sign-in: put a changed auth.json back so the other workers get it."""
        if not AUTH.exists():
            return
        if sha(AUTH) != self.auth_sha:
            aws("secretsmanager", "put-secret-value", "--secret-id", SECRET_CODEX, "--secret-string", f"file://{AUTH}", quiet=True)
            self.auth_sha = sha(AUTH)
            self.log("auth refreshed")
        else:
            self.log("auth unchanged")

    def render(self, has_code):
        parts = []
        if self.cs:
            if has_code:
                run(["python3", "tools/codewalk.py", self.lid, "--render", "--out", str(self.out / "part-c.mp4")], cwd=VIDEO, log=self.out / "logs" / "codewalk.log")
                parts = [self.out / "part-a.mp4", self.out / "part-c.mp4"]
            else:
                parts = [self.out / "part-a.mp4"]
        elif has_code:
            need = [self.out / "part-a.mp4", self.out / "part-d.mp4", self.code_dir / "spec.json"]
            miss = [str(p) for p in need if not p.exists()]
            if miss:
                raise Stop("failed", "Codex did not deliver: " + ", ".join(miss), 1)
            run(["python3", "tools/codewalk.py", self.lid, "--render", "--out", str(self.out / "part-c.mp4")], cwd=VIDEO, log=self.out / "logs" / "codewalk.log")
            parts = [self.out / "part-a.mp4", self.out / "part-c.mp4", self.out / "part-d.mp4"]
        else:
            if not (self.out / "part-a.mp4").exists():
                raise Stop("failed", "Codex did not deliver part-a.mp4", 1)
            parts = [self.out / "part-a.mp4"]
        self.parts = parts
        run(["python3", "tools/join.py", "-o", str(self.film), *map(str, parts)], cwd=VIDEO, log=self.out / "logs" / "join.log")
        # Joined parts can average 29.9x fps (variable timing from the parts): make the film constant 30 fps.
        info = probe(self.film)
        if abs(info["fps"] - 30) >= 0.01:
            cfr = self.film.with_name(self.film.stem + ".cfr.mp4")
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(self.film), "-vf", "fps=30", "-fps_mode", "cfr", "-c:v", "libx264",
                 "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(cfr)])
            cfr.replace(self.film)
            self.notes.append(f"film re-encoded to constant 30 fps (was {info['fps']:.3f})")

    def run_checks(self, has_code):
        film = self.film
        info = probe(film)
        self.checks["format"] = info
        self.checks["format_ok"] = info["width"] == 1920 and info["height"] == 1080 and abs(info["fps"] - 30) < 0.01 \
            and info["audio"] == "aac" and info["rate"] == 48000
        lufs = loudness(film)
        self.checks["lufs"] = lufs
        self.checks["lufs_ok"] = lufs is not None and abs(lufs + 16) <= 1.0
        code_span = None
        if has_code:
            r = subprocess.run(["python3", "tools/codewalk.py", self.lid, "--check"], cwd=VIDEO, capture_output=True, text=True)
            self.checks["code_check"] = r.stdout.strip()
            self.checks["code_ok"] = r.returncode == 0
            a = duration(self.out / "part-a.mp4")
            code_span = [round(a, 2), round(a + duration(self.out / "part-c.mp4"), 2)]
        self.checks["code_segment"] = code_span
        # Real captures (docs pages, DevTools, terminals) are shown as they are and are not scanned: Codex lists them
        # in real-captures.json in its parts' own seconds; here they move into film time.
        starts = {"A": 0.0, "D": (code_span[1] if code_span else None)}
        lens = {"A": duration(self.out / "part-a.mp4"), "D": duration(self.out / "part-d.mp4") if code_span and (self.out / "part-d.mp4").exists() else 0}
        real = []
        rc = self.out / "real-captures.json"
        if rc.exists():
            try:
                items = json.loads(rc.read_text())
            except ValueError:
                items = []
                self.notes.append("real-captures.json is not valid JSON: nothing was skipped")
            for it in items if isinstance(items, list) else []:
                part = str(it.get("part", "A")).upper()
                try:
                    a0, b0 = float(it["start"]), float(it["end"])
                except (KeyError, TypeError, ValueError):
                    a0 = b0 = -1
                if starts.get(part) is None or not (0 <= a0 < b0 <= lens[part] + 0.5):
                    self.notes.append(f"real-captures.json entry ignored (bad part or times): {json.dumps(it)[:160]}")
                    continue
                real.append({"start": round(starts[part] + a0, 2), "end": round(starts[part] + b0, 2), "part": part,
                             "what": it.get("what", ""), "url": it.get("url", "")})
        else:
            self.notes.append("no real-captures.json: every frame outside the code segment was scanned")
        self.checks["real_captures"] = real
        skips = ([{"start": code_span[0], "end": code_span[1], "what": "code segment"}] if code_span else []) + real
        flags, frames = ocr_scan(film, skips, self.out / "check" / "ocr", CODE_STRICT if self.cs else None)
        self.checks["ocr_frames"] = frames
        self.checks["ocr_flags"] = flags
        self.checks["ocr_ok"] = not flags
        tr = self.out / "transcript.md"
        said = re.sub(r"[‘’]", "'", tr.read_text()) if tr.exists() else ""
        self.checks["closing_line_ok"] = CLOSING in said
        self.checks["duration"] = round(duration(film), 2)
        self.checks["parts"] = {p.name: round(duration(p), 2) for p in self.parts}
        # Stills spread over the film, for a quick look.
        sd = self.out / "film-stills"
        shutil.rmtree(sd, ignore_errors=True)
        sd.mkdir()
        dur = self.checks["duration"]
        for i in range(6):
            t = dur * (i + 0.5) / 6
            run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(film), "-frames:v", "1", str(sd / f"still-{i + 1:02d}-{int(t)}s.png")])

    def report(self):
        ok_keys = [k for k in self.checks if k.endswith("_ok") or k == "run_passed"]
        passed = all(self.checks[k] for k in ok_keys)
        rep = {"lecture": self.lid, "title": getattr(self, "title", ""), "instance": self.instance, "commit": getattr(self, "commit", ""),
               "started": self.started, "finished": now(), "stage_seconds": self.times, "checks": self.checks,
               "passed": passed, "usage": self.usage, "notes": self.notes}
        cd = self.out / "check"
        cd.mkdir(exist_ok=True)
        (cd / "report.json").write_text(json.dumps(rep, indent=1, ensure_ascii=False) + "\n")
        md = [f"# Worker report: lecture {self.num} {rep['title']}", "",
              f"Result: **{'PASS' if passed else 'FAIL'}** · instance {self.instance} · commit {rep['commit'][:10]} · {rep['finished']}", "",
              "| Check | Result |", "|---|---|"]
        for k in ok_keys:
            md.append(f"| {k} | {'pass' if self.checks[k] else 'FAIL'} |")
        md += ["", f"Film {self.checks.get('duration')} s, parts {self.checks.get('parts')}, loudness {self.checks.get('lufs')} LUFS, "
               f"code segment {self.checks.get('code_segment')}", "", f"Code check: {self.checks.get('code_check', 'n/a (no lesson code)')}", "",
               f"OCR: {self.checks.get('ocr_frames')} frames every 2 s outside the code segment and the real captures, "
               f"{len(self.checks.get('ocr_flags', []))} flagged"]
        for r in self.checks.get("real_captures", []):
            md.append(f"- {r['start']}-{r['end']} s (part {r['part']}): real capture, not scanned: {r['what']} {r['url']}".rstrip())
        for f in self.checks.get("ocr_flags", []):
            md.append(f"- {f['t']} s: `{f['text']}`")
        md += ["", "| Stage | Seconds |", "|---|---:|"] + [f"| {k} | {v:.0f} |" for k, v in self.times.items()]
        md += ["", f"Usage: {json.dumps(self.usage)}"] + ([""] + [f"- {n}" for n in self.notes] if self.notes else [])
        (cd / "REPORT.md").write_text("\n".join(md) + "\n")
        return passed

    def upload_all(self):
        dst = f"s3://{BUCKET}/lectures/{self.lid}"
        o = self.out
        pairs = [(self.film, f"{self.lid}.mp4")]
        pairs += [(p, f"parts/{p.name}") for p in getattr(self, "parts", [])]
        for name in ("transcript.md", "sources.md", "plan.md", "REPORT.md", "code-narration.json", "codex-final.md", "brief.md", "real-captures.json"):
            pairs.append((o / name, name))
        pairs += [(self.code_dir / "spec.json", "code/spec.json"), (self.code_dir / "walk.json", "code/walk.json"),
                  (o / "run" / "run.mp4", "run/run.mp4"), (o / "run" / "run-terminal.txt", "run/run-terminal.txt"),
                  (o / "run" / "run-index.json", "run/run-index.json"), (o / "run" / "record.config.ts", "run/record.config.ts"),
                  (o / "check" / "report.json", "check/report.json"), (o / "check" / "REPORT.md", "check/REPORT.md"),
                  (o / "logs" / "worker.log", "logs/worker.log")]
        for src, key in pairs:
            if src.exists():
                aws("s3", "cp", str(src), f"{dst}/{key}", "--only-show-errors")
        for folder, key in ((o / "stills", "stills"), (o / "film-stills", "film-stills"), (o / "voice", "voice"), (o / "check" / "ocr", "check/ocr")):
            if folder.exists():
                aws("s3", "sync", str(folder), f"{dst}/{key}", "--only-show-errors", "--delete", "--exclude", "*.png.txt")
        self.log(f"uploaded to {dst}/")

    # ---- helpers ------------------------------------------------------------------------------------------
    def spawn(self, cmd, logfile, **kw):
        logfile.parent.mkdir(parents=True, exist_ok=True)
        p = subprocess.Popen(cmd, stdout=open(logfile, "w"), stderr=subprocess.STDOUT, start_new_session=True, **kw)
        self.procs.append(p)
        return p

    def clean_tmp(self):
        """Codex leaves hundreds of MB of working files in /tmp: remove this user's entries made during the lecture."""
        for p in Path("/tmp").iterdir():
            try:
                st = p.lstat()
                if st.st_uid == os.getuid() and st.st_mtime >= self.t0 and not p.name.startswith((".X", "tmux-")):
                    shutil.rmtree(p) if p.is_dir() and not p.is_symlink() else p.unlink()
            except OSError:
                pass

    def stop_services(self):
        # Codex can leave the Keyframes workspace server or a browser running: they must not outlive the lecture.
        for pat in ("keyframes/scripts/workspace.mjs", "--remote-debugging-pipe", "chrome-headless-shell"):
            subprocess.run(["pkill", "-u", str(os.getuid()), "-f", pat], capture_output=True)
        for p in reversed(self.procs):
            try:
                os.killpg(p.pid, signal.SIGTERM)
                p.wait(timeout=15)
            except Exception:
                try:
                    os.killpg(p.pid, signal.SIGKILL)
                except Exception:
                    pass
        self.procs.clear()

    def main(self, has_code=None):
        if not self.reuse and (self.out.exists() or self.code_dir.exists()):
            # A fresh run: earlier outputs for this lecture move aside (Codex must not build on a stale spec).
            arch = HOME / "lecture-archive" / f"{self.lid}-{dt.datetime.now().strftime('%Y%m%d-%H%M%S')}"
            arch.mkdir(parents=True)
            for d in ((self.out,) if self.cs else (self.out, self.code_dir)):  # cs: the code walk spec is the repo's
                if d.exists():
                    shutil.move(str(d), arch / d.name)
        (self.out / "logs").mkdir(parents=True, exist_ok=True)
        self.log_f = open(self.out / "logs" / "worker.log", "a")
        self.film = self.out / f"{self.lid}.mp4"
        self.status("running")
        code = 0
        try:
            with self.stage("pull"):
                self.pull()
            with self.stage("secrets"):
                self.secrets()
            with self.stage("orderly"):
                self.services()
            has_code = self.lesson()
            if has_code:
                with self.stage("record"):
                    self.record()
            if self.cs:
                with self.stage("coursesmith"):
                    self.cs_inputs(has_code)
                brief = None
            else:
              with self.stage("brief"):
                brief = self.brief(has_code)
            if self.dry:
                self.log(f"--dry: stopping after the brief ({self.out / 'brief.md'})")
                return 0
            done = (self.out / "part-a.mp4").exists() and (not has_code or (self.out / "part-d.mp4").exists())
            if self.cs:
                pass
            elif self.reuse and done:
                self.notes.append("--reuse: Codex skipped, its earlier outputs were used")
            else:
                with self.stage("codex"):
                    self.codex(brief)
            self.usage["elevenlabs_characters"] = eleven_delta(self.eleven_before)
            with self.stage("render"):
                self.render(has_code)
            with self.stage("checks"):
                self.run_checks(has_code)
            passed = self.report()
            final_state = "done" if passed else "failed"
            reason = "" if passed else "checks failed: see check/REPORT.md"
        except Stop as s:
            final_state, reason, code = s.state, s.reason, s.code
            self.log(f"STOP {s.state}: {s.reason}")
        except Exception as e:  # noqa: BLE001 - report every failure as a status, never a silent exit
            final_state, reason, code = "failed", f"{type(e).__name__}: {e}"[:500], 1
            self.log(f"FAILED: {reason}")
        finally:
            self.stop_services()
            if AUTH.exists() and hasattr(self, "auth_sha"):
                self.sync_auth()
        if final_state in ("failed",) and not (self.out / "check" / "report.json").exists():
            self.report()
        if self.upload:
            with self.stage("upload"):
                self.upload_all()
            self.report()  # the upload time is in the report too
            aws("s3", "cp", str(self.out / "check" / "report.json"), f"s3://{BUCKET}/lectures/{self.lid}/check/report.json", "--only-show-errors")
            aws("s3", "cp", str(self.out / "check" / "REPORT.md"), f"s3://{BUCKET}/lectures/{self.lid}/check/REPORT.md", "--only-show-errors")
        self.status(final_state, reason)
        self.clean_tmp()
        self.log(f"lecture {self.lid}: {final_state} {reason}")
        return code if final_state != "done" and code else (0 if final_state == "done" else 1)


LESSON_WRAPPER = """// Generated by course/video/worker/worker.py: the lesson's own config, recorded (video on, slowMo 500).
import base from '{base}';

const video = {{ mode: 'on' as const, size: {{ width: 1280, height: 720 }} }};
const rec = (u: any = {{}}) => ({{ ...u, video, launchOptions: {{ ...(u.launchOptions || {{}}), slowMo: 500 }} }});

export default {{
  ...base,
  outputDir: '{out}',
  reporter: [['list'], ['json', {{ outputFile: '{json_out}' }}]],
  use: rec((base as any).use),
  projects: (base as any).projects?.map((p: any) => ({{ ...p, use: rec(p.use) }})),
}};
"""


RECORD_CONFIG = """// Generated by course/video/worker/worker.py for lecture {lid}: the lesson's tests with a video of every page,
// slowed down so a viewer can follow each action (same shape as pilots/07-02/run/record.config.ts).
import {{ defineConfig, devices }} from '@playwright/test';

export default defineConfig({{
  testDir: '{test_dir}',
  workers: 1,
  outputDir: './results',
  reporter: [['list'], ['json', {{ outputFile: '{json_out}' }}]],
  use: {{
    baseURL: 'http://localhost:{port}',
  }},
  projects: [
    {{
      name: 'chromium',
      use: {{
        ...devices['Desktop Chrome'],
        video: {{
          mode: 'on',
          size: {{ width: 1280, height: 720 }},
        }},
        launchOptions: {{ slowMo: 500 }},
      }},
    }},
  ],
}});
"""


def run(cmd, cwd=None, log=None, env=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, env=env)
    if log:
        Path(log).parent.mkdir(parents=True, exist_ok=True)
        with open(log, "a") as f:
            f.write("$ " + " ".join(map(str, cmd)) + "\n" + r.stdout + r.stderr + "\n")
    if r.returncode:
        tail = (r.stderr.strip() or r.stdout.strip())[-600:]
        raise RuntimeError(f"{Path(str(cmd[0])).name} {' '.join(map(str, cmd[1:3]))} failed: {tail}")
    return r.stdout


def git(*a):
    return subprocess.run(["git", *a], cwd=REPO, capture_output=True, text=True).stdout.strip()


def aws(*a, quiet=False):
    r = subprocess.run(["aws", "--region", REGION, *a], capture_output=True, text=True)
    if r.returncode:
        # Never echo a secrets call's output: it could hold the secret.
        raise RuntimeError(f"aws {a[0]} {a[1]} failed" + ("" if a[0] == "secretsmanager" else f": {r.stderr.strip()[-300:]}"))
    return "" if quiet else r.stdout


def get_secret(name):
    r = subprocess.run(["aws", "--region", REGION, "secretsmanager", "get-secret-value", "--secret-id", name,
                        "--query", "SecretString", "--output", "text"], capture_output=True, text=True)
    if r.returncode:
        raise Stop("failed", f"could not read secret {name} (check the instance role)", 1)
    return r.stdout.rstrip("\n")


def write_private(path: Path, text: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write(text)
    os.chmod(path, 0o600)


def sha(p: Path):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def eleven_used(key):
    """Characters used this billing period, if the key may read it (the pilot's key could not)."""
    try:
        req = urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": key})
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read()).get("character_count")
    except Exception:
        return None


def eleven_delta(before):
    if before is None:
        return "not readable with this key (tej_voice.py prints each clip's characters; see Codex's REPORT.md)"
    try:
        key = next(l.split("=", 1)[1].strip() for l in ENVFILE.read_text().splitlines() if l.startswith("ELEVENLABS_API_KEY="))
        after = eleven_used(key)
        return None if after is None else after - before
    except Exception:
        return None


def codex_usage(events):
    tot = {}
    turns = 0
    for ev in events:
        u = ev.get("usage") if isinstance(ev, dict) else None
        if ev.get("type") == "turn.completed" and isinstance(u, dict):
            turns += 1
            for k, v in u.items():
                if isinstance(v, (int, float)):
                    tot[k] = tot.get(k, 0) + v
    tot["turns"] = turns
    return tot


def instance_id():
    try:
        tok = urllib.request.urlopen(urllib.request.Request("http://169.254.169.254/latest/api/token", method="PUT",
                                     headers={"X-aws-ec2-metadata-token-ttl-seconds": "60"}), timeout=2).read().decode()
        return urllib.request.urlopen(urllib.request.Request("http://169.254.169.254/latest/meta-data/instance-id",
                                      headers={"X-aws-ec2-metadata-token": tok}), timeout=2).read().decode()
    except Exception:
        return os.uname().nodename


def outline_entry(num):
    for f in sorted((REPO / "outline").glob("part-*.md")):
        lines = f.read_text().splitlines()
        for i, l in enumerate(lines):
            m = re.match(rf"#### {re.escape(num)}\s+(.*)", l)
            if m:
                j = i + 1
                while j < len(lines) and not lines[j].startswith("#"):
                    j += 1
                return "\n".join(lines[i:j]), m[1].replace("`", "").strip(), f.relative_to(REPO)
    raise Stop("failed", f"no '#### {num}' entry in outline/part-*.md", 1)


def duration(p: Path) -> float:
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).strip())


def probe(p: Path):
    j = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(p)]))
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), {})
    n, d = v["avg_frame_rate"].split("/")
    return {"width": v["width"], "height": v["height"], "fps": round(int(n) / max(1, int(d)), 3), "video": v["codec_name"],
            "audio": a.get("codec_name"), "rate": int(a.get("sample_rate", 0)), "channels": a.get("channels")}


def loudness(p: Path):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-vn", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    try:
        return round(float(json.loads(re.findall(r"\{[^{}]*\}", err)[-1])["input_i"]), 2)
    except Exception:
        return None


def ocr_frame(png: Path):
    """tesseract on one frame: the lines it reads with confidence >= 60, joined per text line."""
    tsv = subprocess.run(["tesseract", str(png), "stdout", "--psm", "11", "tsv"], capture_output=True, text=True,
                         env=dict(os.environ, OMP_THREAD_LIMIT="1")).stdout  # one thread each: the frames run in parallel
    lines = {}
    for row in tsv.splitlines()[1:]:
        c = row.split("\t")
        if len(c) < 12 or not c[11].strip():
            continue
        try:
            conf = float(c[10])
        except ValueError:
            continue
        if conf >= 60:
            lines.setdefault((c[2], c[3], c[4]), []).append(c[11])
    return [" ".join(w) for w in lines.values()]


def ocr_scan(film: Path, skip, folder: Path, pattern=None):
    """One frame every 2 s outside the skipped spans (code segment, real captures); flag any code-like text
    (CODE-ON-SCREEN-RULES.md C1)."""
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    dur = duration(film)
    times = [t for t in range(0, int(dur) + 1, 2) if not any(k["start"] - 0.5 <= t <= k["end"] + 0.5 for k in skip)]
    with tempfile.TemporaryDirectory() as tmp:
        def one(t):
            png = Path(tmp) / f"t{t:05d}.png"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t), "-i", str(film), "-frames:v", "1", str(png)], check=True)
            return t, ocr_frame(png)

        with cf.ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
            res = sorted(ex.map(one, times))
    flags, allt = [], []
    for t, lines in res:
        allt.append({"t": t, "lines": lines})
        for l in lines:
            # Two-character reads ("I;") are tesseract noise on edges and icons; real code is longer.
            if len(l.strip()) >= 3 and (pattern or CODE_LIKE).search(l):
                flags.append({"t": t, "text": l})
    for t in sorted({f["t"] for f in flags}):  # keep the flagged frames for a look
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t), "-i", str(film), "-frames:v", "1", str(folder / f"flag-{t:05d}s.png")])
    (folder / "ocr.json").write_text(json.dumps({"skipped": skip, "frames": allt, "flags": flags}, indent=1, ensure_ascii=False) + "\n")
    return flags, len(times)


if __name__ == "__main__":
    args = sys.argv[1:]
    ids = [a for a in args if not a.startswith("--")]
    if len(ids) != 1:
        sys.exit(__doc__)
    sys.exit(Job(norm_id(ids[0]), "--reuse" in args, "--no-upload" not in args, "--dry" in args, "--cs" in args).main())
