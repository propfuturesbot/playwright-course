import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Highlight, themes } from 'prism-react-renderer';

/**
 * The coding segment of a lecture: a VS Code window with the code typing in while the narrator
 * explains it, a terminal for runs, and a browser window with the real recording of the run.
 *
 * Rules this component enforces (docs/CODE-ON-SCREEN-RULES.md and the owner's rules):
 * - The code is the repo file, byte for byte (tools/codewalk.py reads it; nobody types it).
 * - Code is never cropped: the font is fitted to the longest line (never under 22 px); long files scroll.
 *   No camera push-in; focus is shown by highlighting and dimming instead.
 * - Important code is marked: `marks` draw an animated box around the exact text, with a note that
 *   sits in the free space under the code, never over it.
 * - Terminal output and the browser are real captures. Until they exist the frame says "pending";
 *   tools/codewalk.py refuses a final render while anything is pending.
 */

export const FPS = 30;
const VS = {
  bg: '#1E1E1E',
  side: '#252526',
  bar: '#333333',
  tab: '#2D2D2D',
  edge: '#3C3C3C',
  text: '#CCCCCC',
  dim: '#858585',
  status: '#007ACC',
  font: '"JetBrains Mono", "SF Mono", Menlo, monospace',
  ui: 'Inter, -apple-system, "Segoe UI", sans-serif',
  accent: '#3FC1B0',
  mark: '#FFC857',
  ok: '#4CC37E',
  bad: '#F14C4C',
};
const CHAR = 0.602; // monospace advance width, in em
const MAX_FONT = 30;
const MIN_FONT = 22;
const TERM_FONT = 22;

// Layout (1920x1080)
const IDE_X = 30;
const IDE_Y = 30;
const IDE_H = 1020;
const IDE_W_FULL = 1860;
const IDE_W_BESIDE = 1240; // when a browser still sits beside the editor
const ACT_W = 52; // activity bar
const EXPL_W_FULL = 460; // explorer (hidden in the narrow, browser-beside layout)
const GUTTER = 64;
const TITLE_H = 44;
const TAB_H = 48;
const STATUS_H = 34;
const TERM_H = 360;
// Browser window during a run when nothing sits beside the editor: top right, over the editor, above the terminal.
const OVER = { x: 1890 - 1040, y: 16, w: 1040 };
const BESIDE = { x: IDE_X + IDE_W_BESIDE + 20, w: 1920 - (IDE_X + IDE_W_BESIDE + 20) - 20 };
const BROWSER_BAR = 46;

// Run stage (VISUAL-PLAN.md 1b): the browser recording at its real size (1280x720 fits exactly) with the terminal below.
const STAGE_TOP = 20;
const STAGE_TERM_H = 262;
const STAGE_TERM_FONT = 20;
// Stepping (kind "step"): the IDE and the browser side by side, both fully visible.
const SPLIT_GAP = 20;
const SPLIT_W = (1920 - 2 * IDE_X - SPLIT_GAP) / 2; // each half: 920 px

export type Mark = { line: number; text: string; note?: string; nth?: number };
/** A camera move on the browser recording: zoom in to `rect` (recording pixels: x, y, w, h) at `at` seconds into the
 *  step, hold `hold` seconds, zoom back out to the full browser. `ease` = seconds for each move. */
export type Zoom = { at: number; rect: [number, number, number, number]; hold?: number; ease?: number };
/** A picture beside or over the editor. label BROWSER = the browser panel; any other label (REPORT,
 *  DOCS, TRACE ...) = a large window over the editor. `pending` = not captured yet. */
export type Shot = {
  label: string;
  src?: string;
  video?: string;
  url?: string; // shown in the address bar
  pending?: string; // file name that is still to be captured
  startFrom?: number; // video frame this step starts at (a run that continues across steps)
  frames?: number; // video length in frames: the last frame is held after it ends
  freeze?: boolean; // hold the frame at startFrom (a paused step) instead of playing
  vw?: number; // recording size in pixels (for the frame's aspect and the zoom rects)
  vh?: number;
};
export type TermLine = { text: string; tone?: 'ok' | 'bad' | 'plain' };

export type WalkStep = {
  id: string;
  audio?: string; // narration clip in public/; absent = silent (layout preview)
  duration: number; // seconds
  /** run = full browser at real size + terminal; step = IDE (focus line lit) and browser side by side. */
  kind: 'type' | 'explain' | 'method' | 'run' | 'step' | 'edit' | 'remember' | 'outro';
  zoom?: Zoom[]; // run / step: camera moves on the browser recording
  showLines?: number; // lines of the file visible after this step
  typeFrom?: number; // 0-based line where typing starts (kind: type)
  focus?: [number, number]; // 1-based lines to light up
  marks?: Mark[];
  method?: { signature: string; text: string };
  code?: string; // replaces the file from this step on (kind: edit)
  shots?: Shot[]; // what sits beside / over the editor during this step
  run?: { terminal: TermLine[] | null; pending?: string; continued?: boolean };
  points?: string[]; // remember
  heading?: string; // remember / outro
  next?: string; // outro: the next lecture's title
};

export type Walk = {
  title: string;
  file: string;
  project: string; // window title: "<file> — <project>"
  status?: string; // right side of the status bar
  code: string;
  language?: string; // prism language: tsx (default), yaml, json, bash, markdown
  tree: string[]; // explorer lines, from the real repo
  music?: string;
  musicVolume?: number;
  shots: Shot[]; // default stills
  steps: WalkStep[];
};

export const GAP = 0.35;
export const stepFrames = (s: WalkStep) => Math.ceil((s.duration + GAP) * FPS);
export const walkFrames = (w: Walk) => w.steps.reduce((n, s) => n + stepFrames(s), 0) + FPS;

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const isBrowser = (s: Shot) => s.label.toUpperCase() === 'BROWSER';

type Layout = { ideW: number; explW: number; beside: boolean };
/** Beside layout only when a browser still is shown outside runs; otherwise the editor gets the full width. */
export const layoutOf = (w: Walk): Layout => {
  const beside =
    (w.shots ?? []).some(isBrowser) || w.steps.some((s) => s.kind !== 'run' && s.kind !== 'step' && (s.shots ?? []).some(isBrowser));
  return beside ? { ideW: IDE_W_BESIDE, explW: 0, beside } : { ideW: IDE_W_FULL, explW: EXPL_W_FULL, beside };
};

/** Half/half split for "step" steps: the font that fits the longest line in the IDE half, never under 22 px;
 *  lines longer than the pane wrap (soft wrap, like VS Code's word wrap), so nothing is cropped. */
export const splitLayout = (w: Walk) => {
  const versions = [w.code, ...w.steps.map((s) => s.code).filter(Boolean)] as string[];
  const longest = Math.max(...versions.flatMap((c) => c.split('\n').map((l) => l.length)));
  const codeW = SPLIT_W - ACT_W - GUTTER - 40;
  const font = Math.max(MIN_FONT, Math.floor(Math.min(MAX_FONT, codeW / (longest * CHAR))));
  return { font, cols: Math.floor(codeW / (font * CHAR)) };
};

type Tok = { content: string; types: string[] };
/** Wrap one tokenised line into rows of at most `cols` characters, breaking after a space when one is near. */
const wrapTokens = (toks: Tok[], cols: number): Tok[][] => {
  const text = toks.map((t) => t.content).join('');
  if (text.length <= cols) return [toks];
  const indent = (text.match(/^ */)?.[0].length ?? 0) + 2;
  const cuts: number[] = [];
  let pos = 0;
  let width = cols;
  while (text.length - pos > width) {
    let cut = text.lastIndexOf(' ', pos + width);
    if (cut <= pos + width * 0.5) cut = pos + width; else cut += 1;
    cuts.push(cut);
    pos = cut;
    width = cols - indent;
  }
  const rows: Tok[][] = [];
  let row: Tok[] = [];
  let at = 0;
  const bounds = [...cuts, Infinity];
  let b = 0;
  for (const t of toks) {
    let c = t.content;
    while (c.length) {
      const room = bounds[b] - at;
      if (c.length <= room) { row.push({ ...t, content: c }); at += c.length; c = ''; }
      else { if (room > 0) row.push({ ...t, content: c.slice(0, room) }); at += room; c = c.slice(room); rows.push(row); row = [{ content: ' '.repeat(indent), types: ['plain'] }]; b++; }
    }
  }
  rows.push(row);
  return rows;
};

/** Camera transform for the zoom keys at frame f (inside a box of w x h showing a vw x vh recording). */
const zoomAt = (zooms: Zoom[] | undefined, f: number, fps: number, w: number, h: number, vw: number, vh: number) => {
  for (const z of zooms ?? []) {
    const ease = (z.ease ?? 0.6) * fps;
    const a = z.at * fps;
    const b = a + ease + (z.hold ?? 2) * fps;
    if (f < a || f > b + ease) continue;
    const p = f < a + ease ? interpolate(f, [a, a + ease], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
      : f <= b ? 1 : interpolate(f, [b, b + ease], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const [rx, ry, rw, rh] = z.rect;
    const target = Math.min(vw / rw, vh / rh); // the whole rect stays in view
    const k = 1 + (target - 1) * p;
    const cx = ((rx + rw / 2) / vw) * w;
    const cy = ((ry + rh / 2) / vh) * h;
    const tx = Math.min(0, Math.max(w - w * k, w / 2 - cx * k));
    const ty = Math.min(0, Math.max(h - h * k, h / 2 - cy * k));
    return { k, tx, ty };
  }
  return { k: 1, tx: 0, ty: 0 };
};

/** Font size that fits every version of the file across the editor. */
export const fitFont = (w: Walk) => {
  const { ideW, explW } = layoutOf(w);
  const versions = [w.code, ...w.steps.map((s) => s.code).filter(Boolean)] as string[];
  const longest = Math.max(...versions.flatMap((c) => c.split('\n').map((l) => l.length)));
  const codeW = ideW - ACT_W - explW - GUTTER - 40;
  // Height never shrinks the font: long files scroll, like a real editor.
  const size = Math.floor(Math.min(MAX_FONT, codeW / (longest * CHAR)));
  if (size < MIN_FONT) {
    throw new Error(`Code too wide for a readable font (${size}px). Wrap lines to <= ${Math.floor(codeW / (MIN_FONT * CHAR))} chars.`);
  }
  return size;
};

const lineH = (font: number) => Math.round(font * 1.5);
/** How many code lines fit in the editor at this font, with or without the terminal open. */
export const capacity = (font: number, running: boolean) =>
  Math.floor((IDE_H - TITLE_H - TAB_H - STATUS_H - 24 - (running ? TERM_H : 0)) / lineH(font));

const CodeLines: React.FC<{
  code: string;
  typed: number;
  focus?: [number, number];
  glow: number;
  cursor: boolean;
  font: number;
  language?: string;
  scroll: number; // lines scrolled off the top: they fade out instead of leaving a cut-off sliver
}> = ({ code, typed, focus, glow, cursor, font, language, scroll }) => {
  const f = useCurrentFrame();
  const line = lineH(font);
  const visible = code.slice(0, typed);
  return (
    <Highlight theme={themes.vsDark} code={visible.length ? visible : ' '} language={language ?? 'tsx'}>
      {({ tokens, getTokenProps }) => (
        <div style={{ fontFamily: VS.font, fontSize: font, lineHeight: `${line}px`, fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0' }}>
          {tokens.map((ln, i) => {
            const n = i + 1;
            const lit = focus && n >= focus[0] && n <= focus[1];
            const dimmed = focus && !lit;
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  height: line,
                  background: lit ? `rgba(63,193,176,${0.14 * glow})` : 'transparent',
                  boxShadow: lit ? `inset 4px 0 0 rgba(63,193,176,${glow})` : 'none',
                  opacity: (dimmed ? 1 - 0.55 * glow : 1) * Math.min(1, Math.max(0, n - scroll)),
                }}
              >
                <span style={{ width: GUTTER, textAlign: 'right', paddingRight: 22, color: lit ? '#C6C6C6' : '#6E7681', flexShrink: 0 }}>{n}</span>
                <span style={{ whiteSpace: 'pre', color: '#D4D4D4' }}>
                  {ln.map((t, k) => (
                    <span key={k} {...getTokenProps({ token: t })} />
                  ))}
                  {cursor && i === tokens.length - 1 ? (
                    <span style={{ display: 'inline-block', width: 3, height: line - 10, background: '#AEAFAD', marginLeft: 1, verticalAlign: 'middle', opacity: Math.floor(f / 15) % 2 ? 1 : 0 }} />
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Highlight>
  );
};

const NOTE_H = 74;

/** Animated box around an exact piece of code, with an optional note in the free space under the code. */
const Marks: React.FC<{ code: string; marks: Mark[]; font: number; from: number; durationInFrames: number; shown: number; bottom: number }> = ({
  code,
  marks,
  font,
  from,
  durationInFrames,
  shown,
  bottom,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = code.split('\n');
  const line = lineH(font);
  const cw = font * CHAR;
  const span = Math.max(1, marks.length);
  const noted = marks.filter((x) => x.note).length;
  return (
    <>
      {marks.map((m, i) => {
        const src = lines[m.line - 1] ?? '';
        let col = -1;
        let pos = 0;
        for (let k = 0; k <= (m.nth ?? 0); k++) {
          col = src.indexOf(m.text, pos);
          pos = col + 1;
        }
        if (col < 0) return null;
        // Marks come in one after another across the first 60% of the time left in the step.
        const at = from + (i * (durationInFrames - from) * 0.6) / span;
        const p = spring({ frame: f - at, fps, config: { damping: 18, mass: 0.6 } });
        const x = GUTTER + col * cw - 6;
        const y = (m.line - 1) * line + 20 - 2;
        const w = m.text.length * cw + 12;
        const k = marks.slice(0, i).filter((x) => x.note).length;
        const ny = Math.min(shown * line + 20 + 40 + k * NOTE_H, bottom - (noted - k) * NOTE_H);
        const nx = Math.max(GUTTER, Math.min(x, 820));
        const op = interpolate(f, [at + 8, at + 16], [0, 1], clamp);
        // The dashed connector runs down from the mark; drop it if it would cross code (the note still pops in
        // right after its mark, so the pair stays clear without a line through other code).
        const c0 = Math.floor((x + w / 2 - GUTTER) / cw) - 1;
        const cx = x + w / 2;
        const clear =
          lines.slice(m.line, shown).every((l) => !l.slice(Math.max(0, c0), c0 + 3).trim()) &&
          // ...or through a note above its own
          marks.slice(0, i).every((o) => {
            if (!o.note) return true;
            const ox = Math.max(GUTTER, Math.min(GUTTER + lines[o.line - 1].indexOf(o.text) * cw - 6, 820));
            return cx < ox - 10 || cx > ox + o.note.length * 26 * 0.56 + 46;
          });
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: w * Math.min(1, p),
                height: line + 4,
                border: `3px solid ${VS.mark}`,
                borderRadius: 8,
                background: 'rgba(255,200,87,0.10)',
                boxShadow: `0 0 ${18 * p}px rgba(255,200,87,0.45)`,
                opacity: Math.min(1, p * 1.5),
              }}
            />
            {m.note ? (
              <>
                {clear ? <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op }} width={1} height={1}>
                  <path d={`M ${x + w / 2} ${y + line + 4} L ${x + w / 2} ${ny + 26} L ${nx} ${ny + 26}`} stroke={VS.mark} strokeWidth={2.5} fill="none" strokeDasharray="6 5" />
                </svg> : null}
                <div
                  style={{
                    position: 'absolute', left: nx, top: ny, whiteSpace: 'nowrap',
                    background: VS.mark, color: '#1B1B1B', fontFamily: VS.ui, fontWeight: 700, fontSize: 26,
                    padding: '8px 18px', borderRadius: 10, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', opacity: op,
                    transform: `translateY(${interpolate(f, [at + 8, at + 20], [10, 0], { ...clamp, easing: ease })}px)`, zIndex: 5,
                  }}
                >
                  {m.note}
                </div>
              </>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** A real recording or still, or a neutral "pending" frame when the capture does not exist yet. */
const Media: React.FC<{ shot: Shot; fit: 'contain' | 'cover' }> = ({ shot, fit }) => {
  const f = useCurrentFrame();
  if (shot.pending) {
    return (
      <AbsoluteFill style={{ background: '#2A2A2E', alignItems: 'center', justifyContent: 'center', fontFamily: VS.ui, textAlign: 'center' }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, border: '4px solid #6B6B73', marginBottom: 26 }} />
        <div style={{ color: '#D8D8DE', fontSize: 38, fontWeight: 700 }}>Recording pending</div>
        <div style={{ color: '#9A9AA3', fontSize: 24, marginTop: 14 }}>captured later from a real run: {shot.pending}</div>
      </AbsoluteFill>
    );
  }
  if (shot.video) {
    const start = shot.startFrom ?? 0;
    const last = shot.frames ? Math.max(0, shot.frames - 1 - start) : Infinity;
    return (
      <Freeze frame={shot.freeze ? 0 : Number.isFinite(last) ? last : 0} active={shot.freeze || f >= last}>
        <OffthreadVideo src={staticFile(shot.video)} startFrom={start} muted style={{ width: '100%', height: '100%', objectFit: fit }} />
      </Freeze>
    );
  }
  if (shot.src) return <Img src={staticFile(shot.src)} style={{ width: '100%', height: '100%', objectFit: fit }} />;
  return null;
};

const BrowserFrame: React.FC<{ shot: Shot; x: number; y: number; w: number; h: number; pulse: number; z: number; zoom?: Zoom[]; still?: boolean }> = ({
  shot, x, y, w, h, pulse, z, zoom, still,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = still ? 1 : interpolate(f, [0, 14], [0, 1], { ...clamp, easing: ease });
  const cam = zoomAt(zoom, f, fps, w, h - BROWSER_BAR, shot.vw ?? 1280, shot.vh ?? 720);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 12, overflow: 'hidden', background: '#FFFFFF',
        border: `2px solid ${pulse ? `rgba(63,193,176,${0.4 + 0.6 * pulse})` : VS.edge}`,
        boxShadow: `0 30px 90px rgba(0,0,0,0.7), 0 0 ${40 * pulse}px rgba(63,193,176,${0.45 * pulse})`,
        opacity: s, transform: `scale(${0.97 + 0.03 * s})`, zIndex: z,
      }}
    >
      <div style={{ height: BROWSER_BAR, background: '#E8E8EA', display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 16, fontFamily: VS.ui, fontSize: 20, color: '#555' }}>
        <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FF5F57' }} />
        <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FEBC2E' }} />
        <span style={{ width: 13, height: 13, borderRadius: 7, background: '#28C840' }} />
        <span style={{ marginLeft: 20, marginRight: 20, flex: 1, background: '#FFFFFF', borderRadius: 8, padding: '5px 16px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {shot.url ?? (isBrowser(shot) ? '' : shot.label)}
        </span>
      </div>
      <div style={{ position: 'absolute', top: BROWSER_BAR, left: 0, right: 0, bottom: 0, background: '#FFFFFF', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.k})` }}>
          <Media shot={shot} fit="contain" />
        </div>
      </div>
    </div>
  );
};

const Remember: React.FC<{ step: WalkStep; durationInFrames: number }> = ({ step, durationInFrames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pts = step.points ?? [];
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 30% 20%, #1D2B36 0%, #111418 70%)', padding: '0 160px', fontFamily: VS.ui, justifyContent: 'center' }}>
      <div style={{ color: VS.accent, fontSize: 30, letterSpacing: 6, fontWeight: 700, opacity: interpolate(f, [0, 10], [0, 1], clamp) }}>REMEMBER</div>
      <div style={{ color: '#FFFFFF', fontSize: 62, fontWeight: 800, marginTop: 14, marginBottom: 50, opacity: interpolate(f, [4, 16], [0, 1], clamp) }}>{step.heading ?? 'What to take away'}</div>
      {pts.map((p, i) => {
        const at = 20 + (i * (durationInFrames - 60)) / Math.max(1, pts.length);
        const s = spring({ frame: f - at, fps, config: { damping: 16 } });
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30, marginBottom: 34, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: VS.accent, color: '#0E1A1F', fontSize: 34, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</div>
            <div style={{ color: '#E8EEF2', fontSize: 44, lineHeight: 1.3 }}>{p}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ step: WalkStep }> = ({ step }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 6, fps, config: { damping: 18 } });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #1D2B36 0%, #0D1013 75%)', alignItems: 'center', justifyContent: 'center', fontFamily: VS.ui, textAlign: 'center' }}>
      {step.next ? (
        <>
          <div style={{ color: VS.accent, fontSize: 30, letterSpacing: 6, fontWeight: 700, opacity: s }}>UP NEXT</div>
          <div style={{ color: '#FFFFFF', fontSize: 72, fontWeight: 800, marginTop: 20, maxWidth: 1500, opacity: s, transform: `scale(${0.94 + 0.06 * s})` }}>{step.next}</div>
        </>
      ) : null}
      <div style={{ color: '#9DA5B4', fontSize: 40, marginTop: 70, opacity: interpolate(f, [40, 60], [0, 1], clamp) }}>{step.heading ?? "Thanks for watching, and I'll see you in the next one."}</div>
    </AbsoluteFill>
  );
};

/** The terminal: real output wraps (never cropped) and, like a real terminal, scrolls to keep the newest lines. */
const Terminal: React.FC<{ run: NonNullable<WalkStep['run']>; width: number; up: number; durationInFrames: number; height?: number; font?: number; header?: boolean }> = ({
  run, width, up, durationInFrames, height = TERM_H, font = TERM_FONT, header = true,
}) => {
  const f = useCurrentFrame();
  const rowH = Math.round(font * 1.55);
  const perRow = Math.floor((width - 40) / (font * CHAR)) - 10; // slack for wrapping at spaces
  const rowsFit = Math.floor((height - (header ? 52 : 16)) / rowH);
  const lines = run.terminal ?? [];
  const shown = lines
    .map((l, i) => {
      const at = run.continued ? 0 : 18 + i * Math.max(10, Math.floor((durationInFrames * 0.75) / Math.max(1, lines.length)));
      if (f < at) return null;
      const text = i === 0 && !run.continued ? l.text.slice(0, Math.round(interpolate(f, [at, at + 22], [0, l.text.length], clamp))) : l.text;
      return { ...l, text, rows: l.text ? Math.ceil(l.text.length / perRow) : 0.5 }; // blank lines take half a row
    })
    .filter(Boolean) as (TermLine & { rows: number })[];
  // Drop the oldest lines until the newest fit.
  let rows = shown.reduce((n, l) => n + l.rows, 0);
  while (rows > rowsFit && shown.length > 1) rows -= shown.shift()!.rows;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * up, background: '#181818', borderTop: `1px solid ${VS.edge}`, overflow: 'hidden', zIndex: 7 }}>
      {header ? (
        <div style={{ display: 'flex', gap: 26, padding: '10px 20px', fontFamily: VS.ui, fontSize: 18, color: VS.dim, letterSpacing: 1 }}>
          <span>PROBLEMS</span>
          <span>OUTPUT</span>
          <span style={{ color: '#E7E7E7', borderBottom: '1px solid #E7E7E7' }}>TERMINAL</span>
        </div>
      ) : null}
      <div style={{ padding: header ? '4px 20px' : '10px 20px', fontFamily: VS.font, fontSize: font, lineHeight: `${rowH}px` }}>
        {run.terminal === null ? (
          <div style={{ fontFamily: VS.ui, color: VS.dim, fontSize: 24, marginTop: 30 }}>Terminal output pending: captured later from a real run{run.pending ? ` (${run.pending})` : ''}</div>
        ) : (
          shown.map((l, i) => (
            <div key={i} style={{ color: l.tone === 'ok' ? VS.ok : l.tone === 'bad' ? VS.bad : '#E7E7E7', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', height: l.text ? undefined : rowH / 2 }}>
              {l.text || ' '}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/** A test run (VISUAL-PLAN.md 1b): the whole browser recording at its real size, uncropped, with the terminal of
 *  the same run below it. Zoom keys move the camera on the recording and always return to the full browser. */
const RunStage: React.FC<{ step: WalkStep; shots: Shot[]; durationInFrames: number }> = ({ step, shots, durationInFrames }) => {
  const f = useCurrentFrame();
  const browser = shots.find(isBrowser);
  const continued = !!step.run?.continued;
  const vw = browser?.vw ?? 1280;
  const vh = browser?.vh ?? 720;
  const termTop = 1080 - 18 - STAGE_TERM_H;
  const maxH = termTop - 14 - STAGE_TOP - BROWSER_BAR;
  const scale = Math.min(1, maxH / vh, 1860 / vw); // never larger than real size, never cropped
  const w = Math.round(vw * scale);
  const h = BROWSER_BAR + Math.round(vh * scale);
  const up = continued ? 1 : interpolate(f, [0, 14], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 30%, #1A1F26 0%, #0E0F12 80%)' }}>
      {browser ? <BrowserFrame shot={browser} x={Math.round((1920 - w) / 2)} y={STAGE_TOP} w={w} h={h} pulse={0} z={10} zoom={step.zoom} still={continued} /> : null}
      <div style={{ position: 'absolute', left: IDE_X, top: termTop, width: IDE_W_FULL, height: STAGE_TERM_H, borderRadius: 10, overflow: 'hidden', border: `1px solid ${VS.edge}`, background: '#181818', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', opacity: up }}>
        {step.run ? <Terminal run={step.run} width={IDE_W_FULL} up={1} durationInFrames={durationInFrames} height={STAGE_TERM_H} font={STAGE_TERM_FONT} header={false} /> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Stepping through a test (VISUAL-PLAN.md 1b): the IDE and the browser side by side, each half the width, both
 *  fully visible. The current line is lit in the IDE; the browser recording plays (or holds) its effect. */
const StepSplit: React.FC<{ walk: Walk; step: WalkStep; code: string; shots: Shot[] }> = ({ walk, step, code, shots }) => {
  const f = useCurrentFrame();
  const { font, cols } = splitLayout(walk);
  const line = lineH(font);
  const browser = shots.find(isBrowser);
  const [a, b] = step.focus ?? [1, 1];
  const glow = interpolate(f, [4, 18], [0, 1], clamp);
  const bodyH = IDE_H - TITLE_H - TAB_H - STATUS_H - 24;
  const vw = browser?.vw ?? 1280;
  const vh = browser?.vh ?? 720;
  const bw = SPLIT_W;
  const bh = BROWSER_BAR + Math.round((bw * vh) / vw);
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      <div style={{ position: 'absolute', left: IDE_X, top: IDE_Y, width: SPLIT_W, height: IDE_H, background: VS.bg, borderRadius: 12, overflow: 'hidden', border: `1px solid ${VS.edge}`, boxShadow: '0 30px 90px rgba(0,0,0,0.6)' }}>
        <div style={{ height: TITLE_H, background: VS.bar, display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 16, fontFamily: VS.ui, fontSize: 20, color: VS.dim }}>
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FF5F57' }} />
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FEBC2E' }} />
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#28C840' }} />
          <span style={{ flex: 1, textAlign: 'center', marginRight: 60, whiteSpace: 'nowrap', overflow: 'hidden' }}>{walk.file} — {walk.project}</span>
        </div>
        <div style={{ display: 'flex', height: IDE_H - TITLE_H - STATUS_H }}>
          <div style={{ width: ACT_W, background: VS.bar, flexShrink: 0 }} />
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <div style={{ height: TAB_H, background: VS.tab, display: 'flex', alignItems: 'flex-end' }}>
              <div style={{ background: VS.bg, padding: '10px 22px', fontFamily: VS.ui, fontSize: 20, color: '#FFFFFF', borderTop: `2px solid ${VS.status}` }}>
                <span style={{ color: '#3178C6', fontWeight: 700 }}>TS</span>&nbsp;&nbsp;{walk.file}
              </div>
            </div>
            <Highlight theme={themes.vsDark} code={code} language={walk.language ?? 'tsx'}>
              {({ tokens, getTokenProps }) => {
                // Rows after soft wrap; scroll so the lit lines sit in view with a little context above.
                const rows: { n: number; first: boolean; toks: Tok[] }[] = [];
                tokens.forEach((ln, i) => wrapTokens(ln as Tok[], cols).forEach((r, k) => rows.push({ n: i + 1, first: k === 0, toks: r })));
                const cap = Math.floor(bodyH / line);
                const firstRow = rows.findIndex((r) => r.n === a);
                const lastRow = rows.length - 1 - [...rows].reverse().findIndex((r) => r.n === b);
                let top = Math.max(0, Math.min(firstRow - 3, rows.length - cap), lastRow - cap + 1);
                while (top > 0 && !rows[top].first && top > lastRow - cap + 1) top--; // never open on half a wrapped line
                return (
                  <div style={{ position: 'absolute', top: TAB_H + 20, left: 0, right: 0, fontFamily: VS.font, fontSize: font, lineHeight: `${line}px`, fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0' }}>
                    {rows.slice(top, top + cap).map((r, i) => {
                      const lit = r.n >= a && r.n <= b;
                      return (
                        <div key={i} style={{ display: 'flex', height: line, background: lit ? `rgba(63,193,176,${0.14 * glow})` : 'transparent', boxShadow: lit ? `inset 4px 0 0 rgba(63,193,176,${glow})` : 'none', opacity: lit ? 1 : 1 - 0.45 * glow }}>
                          <span style={{ width: GUTTER, textAlign: 'right', paddingRight: 22, color: lit ? '#C6C6C6' : '#6E7681', flexShrink: 0 }}>{r.first ? r.n : ''}</span>
                          <span style={{ whiteSpace: 'pre', color: '#D4D4D4' }}>
                            {r.toks.map((t, k) => <span key={k} {...getTokenProps({ token: t })} />)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              }}
            </Highlight>
          </div>
        </div>
        <div style={{ height: STATUS_H, background: VS.status, fontFamily: VS.ui, fontSize: 20, color: '#FFF', display: 'flex', alignItems: 'center', gap: 24, paddingLeft: 16 }}>
          <span>main</span>
          <span>Ln {a}</span>
          {walk.status ? <span style={{ marginLeft: 'auto', marginRight: 16 }}>{walk.status}</span> : null}
        </div>
      </div>
      {browser ? (
        <BrowserFrame shot={browser} x={IDE_X + SPLIT_W + SPLIT_GAP} y={Math.round((1080 - bh) / 2)} w={bw} h={bh} pulse={0} z={10} zoom={step.zoom} still />
      ) : null}
    </AbsoluteFill>
  );
};

const StepView: React.FC<{ walk: Walk; step: WalkStep; prevShown: number; code: string; font: number; shots: Shot[]; scrollFrom: number; scrollTo: number }> = ({
  walk,
  step,
  prevShown,
  code,
  font: baseFont,
  shots,
  scrollFrom,
  scrollTo,
}) => {
  const font = baseFont;
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  if (step.kind === 'remember') return <Remember step={step} durationInFrames={durationInFrames} />;
  if (step.kind === 'outro') return <Outro step={step} />;
  if (step.kind === 'run') return <RunStage step={step} shots={shots} durationInFrames={durationInFrames} />;
  if (step.kind === 'step') return <StepSplit walk={walk} step={step} code={code} shots={shots} />;

  const { ideW, explW, beside } = layoutOf(walk);
  const lines = code.split('\n');
  const shownLines = step.showLines ?? lines.length;
  const upto = (n: number) => lines.slice(0, n).join('\n').length;

  // Typing: the new lines type in over the first 55% of a "type" step.
  const startLine = step.typeFrom ?? prevShown;
  const start = step.kind === 'type' ? upto(startLine) + (startLine ? 1 : 0) : upto(shownLines);
  const end = upto(shownLines);
  const typeEnd = durationInFrames * 0.55;
  const typed = step.kind === 'type' ? Math.round(interpolate(f, [8, typeEnd], [start, end], clamp)) : end;
  const typing = step.kind === 'type' && typed < end;

  const explaining = step.kind === 'explain' || step.kind === 'method' || step.kind === 'edit';
  const focus = explaining ? step.focus : undefined;
  const glow = interpolate(f, [4, 18], [0, 1], clamp);
  const running: boolean = false; // runs have their own stage (RunStage)
  const termUp = running ? (step.run?.continued ? 1 : interpolate(f, [0, 16], [0, 1], { ...clamp, easing: ease })) : 0;
  const line = lineH(font);
  const showMarks = step.marks && step.marks.length && !typing;
  const scroll = interpolate(f, [0, 14], [scrollFrom, scrollTo], { ...clamp, easing: ease });

  const browser = shots.find(isBrowser);
  const win = shots.find((s) => !isBrowser(s));
  const pulse = 0;
  const tree = walk.tree;

  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {/* VS Code window */}
      <div style={{ position: 'absolute', left: IDE_X, top: IDE_Y, width: ideW, height: IDE_H, background: VS.bg, borderRadius: 12, overflow: 'hidden', border: `1px solid ${VS.edge}`, boxShadow: '0 30px 90px rgba(0,0,0,0.6)' }}>
        <div style={{ height: TITLE_H, background: VS.bar, display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 16, fontFamily: VS.ui, fontSize: 20, color: VS.dim }}>
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FF5F57' }} />
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#FEBC2E' }} />
          <span style={{ width: 13, height: 13, borderRadius: 7, background: '#28C840' }} />
          <span style={{ flex: 1, textAlign: 'center', marginRight: 60 }}>
            {walk.file} — {walk.project}
          </span>
        </div>
        <div style={{ display: 'flex', height: IDE_H - TITLE_H - STATUS_H }}>
          <div style={{ width: ACT_W, background: VS.bar, flexShrink: 0 }} />
          {explW ? (
            <div style={{ width: explW, background: VS.side, fontFamily: VS.ui, fontSize: 22, color: VS.text, paddingTop: 12, flexShrink: 0 }}>
              <div style={{ padding: '6px 16px', color: VS.dim, fontSize: 18, letterSpacing: 1 }}>EXPLORER</div>
              {tree.map((t, i) => {
                const mine = t.trim() === walk.file;
                return (
                  <div key={i} style={{ padding: '5px 16px', whiteSpace: 'pre', overflow: 'hidden', textOverflow: 'ellipsis', background: mine ? '#37373D' : 'transparent', color: mine ? '#FFFFFF' : VS.text }}>
                    {t}
                  </div>
                );
              })}
            </div>
          ) : null}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <div style={{ height: TAB_H, background: VS.tab, display: 'flex', alignItems: 'flex-end' }}>
              <div style={{ background: VS.bg, padding: '10px 22px', fontFamily: VS.ui, fontSize: 20, color: '#FFFFFF', borderTop: `2px solid ${VS.status}` }}>
                <span style={{ color: '#3178C6', fontWeight: 700 }}>TS</span>&nbsp;&nbsp;{walk.file}
                {step.kind === 'edit' ? <span style={{ marginLeft: 12, color: VS.dim }}>●</span> : null}
              </div>
            </div>
            <div style={{ position: 'absolute', top: TAB_H, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
              <div style={{ position: 'relative', paddingTop: 20, transform: `translateY(${-scroll * line}px)` }}>
                <CodeLines scroll={scroll} code={code} typed={typed} focus={focus} glow={glow} cursor={step.kind === 'type'} font={font} language={walk.language} />
                {showMarks ? (
                  <div style={{ position: 'absolute', left: 0, top: 0 }}>
                    <Marks
                      code={code}
                      marks={step.marks!}
                      font={font}
                      from={step.kind === 'type' ? Math.ceil(typeEnd) + 4 : 8}
                      durationInFrames={durationInFrames}
                      shown={shownLines}
                      bottom={(scrollTo + capacity(font, running)) * line}
                    />
                  </div>
                ) : null}
              </div>
              {step.kind === 'method' && step.method ? (
                <div
                  style={{
                    position: 'absolute',
                    left: GUTTER + 20,
                    top: Math.min(IDE_H - 460, 20 + ((step.focus ? step.focus[1] : 1) - scrollTo) * line + 22),
                    width: Math.min(1000, ideW - explW - ACT_W - GUTTER - 60),
                    background: '#252526',
                    border: '1px solid #454545',
                    borderRadius: 8,
                    boxShadow: '0 16px 50px rgba(0,0,0,0.7)',
                    opacity: interpolate(f, [10, 20], [0, 1], clamp),
                    transform: `translateY(${interpolate(f, [10, 22], [12, 0], { ...clamp, easing: ease })}px)`,
                    zIndex: 6,
                  }}
                >
                  <div style={{ padding: '14px 18px', fontFamily: VS.font, fontSize: 24, color: '#DCDCAA', borderBottom: '1px solid #454545', whiteSpace: 'pre-wrap' }}>{step.method.signature}</div>
                  <div style={{ padding: '14px 18px', fontFamily: VS.ui, fontSize: 26, lineHeight: 1.4, color: VS.text }}>{step.method.text}</div>
                </div>
              ) : null}
            </div>
            {running && step.run ? (
              <Terminal run={step.run} width={ideW - ACT_W - explW} up={termUp} durationInFrames={durationInFrames} />
            ) : null}
          </div>
        </div>
        <div style={{ height: STATUS_H, background: VS.status, fontFamily: VS.ui, fontSize: 20, color: '#FFF', display: 'flex', alignItems: 'center', gap: 24, paddingLeft: 16 }}>
          <span>main</span>
          <span>TypeScript</span>
          {walk.status ? <span style={{ marginLeft: 'auto', marginRight: 16 }}>{walk.status}</span> : null}
        </div>
      </div>

      {browser
        ? beside
          ? (
            <BrowserFrame shot={browser} x={BESIDE.x} y={IDE_Y + 140} w={BESIDE.w} h={BROWSER_BAR + Math.round((BESIDE.w * 10) / 16)} pulse={pulse} z={10} />
          )
          : (
            <BrowserFrame shot={browser} x={OVER.x} y={OVER.y} w={OVER.w} h={BROWSER_BAR + Math.round((OVER.w * 9) / 16)} pulse={pulse} z={10} />
          )
        : null}
      {/* Anything that is not the browser (the HTML report, docs, a trace): a large window over the editor. */}
      {win ? <BrowserFrame shot={win} x={IDE_X} y={IDE_Y} w={IDE_W_FULL} h={IDE_H} pulse={0} z={20} /> : null}
    </AbsoluteFill>
  );
};

export const CodeWalk: React.FC<{ walk: Walk }> = ({ walk }) => {
  const font = fitFont(walk);
  let from = 0;
  let shown = 0;
  let code = walk.code;
  let shots = walk.shots ?? [];
  let scroll = 0;
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      {walk.music ? <Audio src={staticFile(walk.music)} volume={walk.musicVolume ?? 0.06} loop /> : null}
      {walk.steps.map((s) => {
        const len = stepFrames(s);
        const prev = shown;
        if (s.showLines) shown = s.showLines;
        if (s.code) code = s.code;
        const stepShots = s.shots ?? shots;
        // Scroll like an editor: keep the lines being typed or explained in view, with room for notes.
        const total = code.split('\n').length;
        const cap = capacity(font, s.kind === 'run');
        const want: [number, number] | null =
          s.kind === 'type' ? [(s.typeFrom ?? prev) + 1, s.showLines ?? total]
          : s.focus ? s.focus
          : s.marks?.length ? [Math.min(...s.marks.map((m) => m.line)), Math.max(...s.marks.map((m) => m.line))]
          : s.kind === 'run' ? [Math.max(1, (s.showLines ?? total) - cap + 1), s.showLines ?? total]
          : null;
        const from0 = scroll;
        if (s.kind === 'step') {
          // the split layout scrolls on its own (StepSplit); the editor's scroll is left as it was
        } else if (s.kind === 'run') {
          scroll = Math.max(0, (s.showLines ?? total) - cap); // the last line sits fully above the terminal
        } else if (s.kind !== 'remember' && s.kind !== 'outro' && want) {
          const notes = (s.marks ?? []).filter((m) => m.note).length;
          const room = cap - Math.ceil((notes * NOTE_H + (notes ? 60 : 0)) / lineH(font)) - (s.kind === 'method' ? 6 : 0);
          if (want[0] - 1 < scroll) scroll = Math.max(0, want[0] - 2);
          else if (want[1] > scroll + room) scroll = Math.max(0, Math.min(want[0] - 2, want[1] - room));
        }
        scroll = Math.max(0, Math.min(scroll, Math.max(0, total - 3)));
        if (s.shots && s.kind !== 'run' && s.kind !== 'step') shots = s.shots; // stills persist; run recordings do not
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={len} name={s.id}>
            <StepView walk={walk} step={s} prevShown={prev} code={code} font={font} shots={stepShots} scrollFrom={from0} scrollTo={scroll} />
            {s.audio ? <Audio src={staticFile(s.audio)} /> : null}
          </Sequence>
        );
        from += len;
        return el;
      })}
    </AbsoluteFill>
  );
};
