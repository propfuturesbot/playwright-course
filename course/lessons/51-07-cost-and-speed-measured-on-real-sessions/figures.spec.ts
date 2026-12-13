import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// No figure without a logged session: every row of FIGURES.md
// must match the JSON result Claude Code printed for it.
interface Session {
  session_id: string;
  num_turns: number;
  duration_ms: number;
  total_cost_usd: number;
  input_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
  output_tokens: number;
}

const here = (...p: string[]) => path.join(__dirname, ...p);
const rows = fs
  .readFileSync(here('FIGURES.md'), 'utf8')
  .split('\n')
  .filter((line) => /^\| s\d/.test(line))
  .map((line) => line.split('|').slice(1, -1).map((c) => c.trim()));

test('every session in the table has its log', () => {
  expect(rows.length).toBeGreaterThan(0);
  for (const [id] of rows) {
    const log = here('sessions', `${id}.json`);
    expect(fs.existsSync(log)).toBe(true);
  }
});

test('every figure matches its session log', () => {
  for (const [id, , turns, seconds, tokensIn, out, usd] of rows) {
    const s: Session = JSON.parse(
      fs.readFileSync(here('sessions', `${id}.json`), 'utf8'),
    );
    const inTotal = s.input_tokens + s.cache_creation_input_tokens
      + s.cache_read_input_tokens;
    expect(Number(turns)).toBe(s.num_turns);
    expect(Number(seconds)).toBeCloseTo(s.duration_ms / 1000, 1);
    expect(Number(tokensIn)).toBe(inTotal);
    expect(Number(out)).toBe(s.output_tokens);
    expect(Number(usd)).toBeCloseTo(s.total_cost_usd, 3);
  }
});
