// Helpers for the tool-UI captures (see capture.config.ts). A capture:
//   1. runs the lesson's real commands from the repo root (sh), keeping their real output for the terminal pane,
//   2. starts the tool's own server (serve: show-report / show-trace --port),
//   3. walks the real UI in a normal page in "beats": slow, with a visible pointer and pauses to read.
// It writes, next to the worker's run.mp4 (course/video/lectures/<id>/run/):
//   <name>-terminal.txt   the real terminal text of each command group (first line = the command typed)
//   capture-marks.json    each beat's start second in the recording, for the walk's "at" keys
import { type Browser, type Locator, type Page, type TestInfo, test } from '@playwright/test';
// The plain library, not the test runner's wrapped one (that one adds the project's context options).
import { chromium } from 'playwright-core';
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

export const REPO = path.resolve(__dirname, '..', '..', '..');

export function runDir(id: string) {
  const dir = path.join(REPO, 'course', 'video', 'lectures', id, 'run');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** The environment of a command typed in a plain terminal: none of the outer test runner's variables. */
function plainEnv(extra: Record<string, string> = {}) {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (v === undefined || /^(PW_|TEST_|PWTEST_)/.test(k) || k === 'CI' || k === 'NODE_OPTIONS') continue;
    env[k] = v;
  }
  return { ...env, FORCE_COLOR: '0', ...extra };
}

/** Run a command as typed in the terminal, from the repo root. Returns the command line and its output. */
export function sh(cmd: string): { code: number; text: string } {
  const r = spawnSync('bash', ['-c', `${cmd} 2>&1`], { cwd: REPO, env: plainEnv(), encoding: 'utf8', maxBuffer: 64 << 20 });
  return { code: r.status ?? 1, text: `${cmd}\n${r.stdout.replace(/\s+$/, '')}\n` };
}

/** A free port, the preferred one if it is free (so the terminal shows the tool's usual port). */
export async function freePort(preferred: number): Promise<number> {
  const tryPort = (p: number) =>
    new Promise<number>((resolve, reject) => {
      const s = net.createServer();
      s.once('error', reject);
      s.listen(p, () => { // no host: the IPv4 and IPv6 wildcard, as the tools bind
        const got = (s.address() as net.AddressInfo).port;
        s.close(() => resolve(got));
      });
    });
  return tryPort(preferred).catch(() => tryPort(0));
}

/** Start a tool server (show-report / show-trace with --port) and wait for the URL it prints. */
export async function serve(cmd: string, urlRe = /(http:\/\/(?:localhost|127\.0\.0\.1):\d+)/) {
  // CLAUDECODE=1 only stops the tool from also opening the desktop's default browser; the capture opens the URL.
  const p = spawn('bash', ['-c', `exec ${cmd}`], { cwd: REPO, env: plainEnv({ CLAUDECODE: '1' }), detached: true });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  const deadline = Date.now() + 60_000;
  while (!urlRe.test(out)) {
    if (p.exitCode !== null || Date.now() > deadline) throw new Error(`${cmd} did not print its URL:\n${out}`);
    await new Promise((r) => setTimeout(r, 200));
  }
  return {
    url: out.match(urlRe)![1],
    text: () => `${cmd}\n${out.replace(/^\n+/, '').replace(/\s+$/, '')}\n`,
    stop: () => {
      try {
        process.kill(-p.pid!, 'SIGTERM');
      } catch {}
    },
  };
}

/** Start a command that keeps running (a paused test), wait until its output matches `until`, then stop it. */
export async function shUntil(cmd: string, until: RegExp, timeoutMs = 120_000) {
  const p = spawn('bash', ['-c', `exec ${cmd}`], { cwd: REPO, env: plainEnv(), detached: true });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  const deadline = Date.now() + timeoutMs;
  while (!until.test(out) && p.exitCode === null && Date.now() < deadline) await new Promise((r) => setTimeout(r, 200));
  await new Promise((r) => setTimeout(r, 500));
  try {
    process.kill(-p.pid!, 'SIGINT');
  } catch {}
  await new Promise((r) => setTimeout(r, 1500));
  try {
    process.kill(-p.pid!, 'SIGKILL');
  } catch {}
  if (!until.test(out)) throw new Error(`${cmd} never printed ${until}:\n${out}`);
  return `${cmd}\n${out.replace(/\s+$/, '')}\n^C\n`;
}

/** Edit a lesson file for one run only (the lesson's "Deliberate failure"), always putting it back. */
export function withEdit<T>(file: string, old: string, neu: string, fn: () => T): T {
  const abs = path.join(REPO, file);
  const original = fs.readFileSync(abs, 'utf8');
  if (original.split(old).length !== 2) throw new Error(`${file} no longer has ${JSON.stringify(old)} exactly once`);
  const restore = () => fs.writeFileSync(abs, original);
  fs.writeFileSync(abs, original.replace(old, neu));
  let r: T;
  try {
    r = fn();
  } catch (e) {
    restore();
    throw e;
  }
  if (r instanceof Promise) return r.finally(restore) as T;
  restore();
  return r;
}

/** Write one terminal pane's text: the first line is the command typed; later commands start with "$ ". */
export function terminal(id: string, name: string, ...parts: string[]) {
  const text = parts.map((t, i) => (i === 0 ? t : `\n$ ${t}`)).join('');
  fs.writeFileSync(path.join(runDir(id), `${name}-terminal.txt`), text);
}

const POINTER = `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15.5 L12.5 22.5 L15.5 21 L12 14 L19 14 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

/** Drives the page slowly and records when each beat starts. */
export class Director {
  private t0: number;
  private x = 640;
  private y = 360;

  /** t0: when the recording started (a Screen recording passes its own start); default now. */
  constructor(private page: Page, private id: string, t0 = Date.now()) {
    this.t0 = t0;
  }

  /** Beats for a native-screen recording (no page of ours): only beat() is used; time counts from the recording. */
  static forScreen(id: string, screen: { t0: number }) {
    return new Director(null as unknown as Page, id, screen.t0);
  }

  /** A visible pointer (headless video has none). Only in the top document; never takes clicks. */
  async install() {
    await this.page.addInitScript((svg) => {
      if (window !== window.top) return;
      const add = () => {
        if (document.getElementById('__capture_pointer')) return;
        const d = document.createElement('div');
        d.id = '__capture_pointer';
        d.innerHTML = svg;
        d.style.cssText = 'position:fixed;left:640px;top:360px;z-index:2147483647;pointer-events:none;transition:left .05s linear,top .05s linear;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))';
        document.documentElement.appendChild(d);
        const last = (window as any).__capture_xy;
        if (last) Object.assign(d.style, { left: last[0] + 'px', top: last[1] + 'px' });
      };
      document.addEventListener('mousemove', (e) => {
        (window as any).__capture_xy = [e.clientX, e.clientY];
        const d = document.getElementById('__capture_pointer');
        if (d) Object.assign(d.style, { left: e.clientX + 'px', top: e.clientY + 'px' });
      }, true);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
      else add();
      setInterval(add, 500);
    }, POINTER);
  }

  seconds() {
    return Math.round(((Date.now() - this.t0) / 1000) * 10) / 10;
  }

  /** One beat of the walk: lasts at least `min` seconds so its narration has time; its start is saved. */
  async beat(name: string, min: number, fn: () => Promise<void>) {
    const start = Date.now();
    // Seconds into this test's own video; codewalk adds the test's start in run.mp4 (run-index.json), so a capture
    // can have several tests (a page part and a native-screen part).
    const file = path.join(runDir(this.id), 'capture-marks.json');
    const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    all[name] = { test: test.info().title, at: this.seconds() };
    fs.writeFileSync(file, JSON.stringify(all, null, 1) + '\n');
    await fn();
    const left = min * 1000 - (Date.now() - start);
    if (left > 0) await new Promise((r) => setTimeout(r, left));
  }

  async pause(s = 1.5) {
    await this.page.waitForTimeout(s * 1000);
  }

  /** Glide the pointer to the element (or a point in it) and rest on it, so the viewer's eye gets there first. */
  async point(target: Locator, rest = 1.5, at?: { x: number; y: number }) {
    await target.scrollIntoViewIfNeeded();
    const b = (await target.boundingBox())!;
    const x = b.x + (at ? at.x : Math.min(b.width / 2, 60));
    const y = b.y + (at ? at.y : b.height / 2);
    await this.page.mouse.move(x, y, { steps: 25 });
    // Over an iframe the top document gets no mousemove: place the pointer explicitly.
    await this.page.evaluate(([px, py]) => {
      (window as any).__capture_xy = [px, py];
      const d = document.getElementById('__capture_pointer');
      if (d) Object.assign(d.style, { left: px + 'px', top: py + 'px' });
    }, [x, y]);
    this.x = x;
    this.y = y;
    await this.pause(rest);
  }

  /** Glide the pointer to a piece of text inside one big block (a <pre> error, a log): to the text itself. */
  async pointText(scope: Locator, text: string, rest = 1.5) {
    await scope.scrollIntoViewIfNeeded();
    const r = await scope.evaluate((el, t) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const i = n.textContent!.indexOf(t);
        if (i < 0) continue;
        const host = n.parentElement!;
        const hb = host.getBoundingClientRect();
        if (hb.top < 60 || hb.bottom > window.innerHeight - 40) host.scrollIntoView({ block: 'center' });
        const range = document.createRange();
        range.setStart(n, i);
        range.setEnd(n, i + Math.min(t.length, 12));
        const b = range.getBoundingClientRect();
        return { x: b.x + Math.min(b.width / 2, 40), y: b.y + b.height / 2 };
      }
      return null;
    }, text);
    if (!r) throw new Error(`text ${JSON.stringify(text)} not found`);
    await this.page.mouse.move(r.x, r.y, { steps: 25 });
    await this.page.evaluate(([px, py]) => {
      (window as any).__capture_xy = [px, py];
      const d = document.getElementById('__capture_pointer');
      if (d) Object.assign(d.style, { left: px + 'px', top: py + 'px' });
    }, [r.x, r.y]);
    await this.pause(rest);
  }

  /** Click where the pointer is after gliding there (for pickers and overlays that take the click themselves). */
  async tap(target: Locator, rest = 2) {
    await this.point(target, 0.8);
    await this.page.mouse.click(this.x, this.y);
    await this.pause(rest);
  }

  async click(target: Locator, rest = 2, opts: { double?: boolean } = {}) {
    await this.point(target, 0.8);
    if (opts.double) await target.dblclick();
    else await target.click();
    await this.pause(rest);
  }

  /** A documentation page (real, from the outline's Docs), with one heading brought to the top and pointed at. */
  async docs(url: string, heading: string | RegExp, rest = 2) {
    if (this.page.url().split('#')[0] !== url) {
      await this.page.goto(url);
      await this.page.waitForLoadState('networkidle').catch(() => {});
    }
    const h = this.page.locator('article').getByRole('heading', { name: heading }).first();
    await h.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    await this.pause(1.2);
    await this.point(h, rest);
  }

  /** Scroll the page under the pointer, slowly. */
  async scroll(dy: number, rest = 1.5) {
    const steps = Math.max(1, Math.round(Math.abs(dy) / 120));
    for (let i = 0; i < steps; i++) {
      await this.page.mouse.wheel(0, dy / steps);
      await this.page.waitForTimeout(120);
    }
    await this.pause(rest);
  }
}

/**
 * Native windows (codegen, the Inspector, UI mode, a headed run, a terminal) are not web pages, so a page video
 * cannot show them. Screen gives a capture its own private X display, exactly 1280x720, records it with ffmpeg
 * x11grab (the real mouse pointer included), and attaches the file as the test's "video", which worker.py turns
 * into run.mp4 like any page video. Windows are placed and driven with xdotool: real X input, as a person would.
 */
export class Screen {
  readonly display: string;
  readonly t0: number;
  private procs: ChildProcess[] = [];
  private browsers: Browser[] = [];
  private ff!: ChildProcess;
  private x = 640;
  private y = 360;

  private constructor(private testInfo: TestInfo, n: number, private file: string) {
    this.display = `:${n}`;
    this.t0 = Date.now();
  }

  static async start(testInfo: TestInfo, n = 97) {
    const s = new Screen(testInfo, n, testInfo.outputPath('screen.mp4'));
    // If the test times out, the worker process exits without our finally: still leave nothing running.
    process.once('exit', () => {
      for (const p of s.procs) kill(p);
      try {
        s.ff?.kill('SIGKILL');
      } catch {}
    });
    const xvfb = spawn('Xvfb', [s.display, '-screen', '0', '1280x720x24', '-nolisten', 'tcp'], { stdio: 'ignore' });
    s.procs.push(xvfb);
    for (let i = 0; i < 50 && !fs.existsSync(`/tmp/.X${n}-lock`); i++) await new Promise((r) => setTimeout(r, 100));
    await new Promise((r) => setTimeout(r, 500));
    s.ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '1', '-framerate', '30', '-video_size', '1280x720',
      '-i', `${s.display}.0+0,0`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', s.file], { stdio: ['pipe', 'ignore', 'inherit'] });
    (s as { t0: number }).t0 = Date.now();
    s.xdo('mousemove', '640', '360');
    return s;
  }

  env(extra: Record<string, string> = {}) {
    return { ...plainEnv(extra), DISPLAY: this.display };
  }

  /** Start a tool on this display (codegen, a headed run...), from the repo root. */
  spawn(cmd: string, extra: Record<string, string> = {}) {
    const p = spawn('bash', ['-c', `exec ${cmd}`], { cwd: REPO, env: this.env({ CLAUDECODE: '1', ...extra }), detached: true });
    let out = '';
    p.stdout!.on('data', (d) => (out += d));
    p.stderr!.on('data', (d) => (out += d));
    this.procs.push(p);
    return { proc: p, text: () => `${cmd}\n${out.replace(/\s+$/, '')}\n`, stop: () => kill(p) };
  }

  xdo(...args: string[]) {
    const r = spawnSync('xdotool', args, { env: this.env(), encoding: 'utf8' });
    return r.stdout.trim();
  }

  /** Wait for a visible window whose title matches, and return its id. */
  async win(name: string, timeoutMs = 60_000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const id = this.xdo('search', '--onlyvisible', '--name', name).split('\n').filter(Boolean)[0];
      if (id) return id;
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error(`no window named ${name}`);
  }

  place(id: string, x: number, y: number, w: number, h: number) {
    this.xdo('windowmove', id, String(x), String(y));
    this.xdo('windowsize', id, String(w), String(h));
    this.xdo('windowraise', id);
  }

  /** Glide the real pointer to (x, y) on the 1280x720 screen. */
  async glide(x: number, y: number, ms = 700) {
    const steps = 18;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.xdo('mousemove', String(Math.round(this.x + (x - this.x) * e)), String(Math.round(this.y + (y - this.y) * e)));
      await new Promise((r) => setTimeout(r, ms / steps));
    }
    this.x = x;
    this.y = y;
  }

  async click(x: number, y: number, rest = 1.2) {
    await this.glide(x, y);
    await new Promise((r) => setTimeout(r, 250));
    this.xdo('click', '1');
    await new Promise((r) => setTimeout(r, rest * 1000));
  }

  async type(text: string, delayMs = 110, rest = 1) {
    this.xdo('type', '--delay', String(delayMs), text);
    await new Promise((r) => setTimeout(r, rest * 1000));
  }

  async key(k: string, rest = 1) {
    this.xdo('key', k);
    await new Promise((r) => setTimeout(r, rest * 1000));
  }

  /** A still of the display (for working out coordinates while writing a capture). */
  shot(name: string) {
    spawnSync('import', ['-window', 'root', this.testInfo.outputPath(`${name}.png`)], { env: this.env() });
  }

  /** A real, headed browser window on this screen (for docs pages), filling it: 1280x720 with its own toolbar. */
  async browser(): Promise<{ browser: Browser; page: Page }> {
    const browser = await chromium.launch({
      headless: false,
      env: this.env(),
      args: ['--window-position=0,0', '--window-size=1280,720'],
    });
    this.browsers.push(browser);
    // The runner adds its project's context options to every new context (deviceScaleFactor among them), which
    // rules out viewport: null; so the page is sized to the window's content area instead (720 minus the toolbar).
    const context = await browser.newContext({ viewport: { width: 1280, height: 633 } });
    return { browser, page: await context.newPage() };
  }

  async stop() {
    for (const b of this.browsers) await b.close().catch(() => {});
    this.ff.stdin!.write('q');
    await new Promise((r) => this.ff.once('exit', r));
    for (const p of this.procs.reverse()) kill(p);
    await this.testInfo.attach('video', { path: this.file, contentType: 'video/mp4' });
  }
}

function kill(p: ChildProcess) {
  try {
    process.kill(-p.pid!, 'SIGTERM');
  } catch {
    try {
      p.kill('SIGTERM');
    } catch {}
  }
}
