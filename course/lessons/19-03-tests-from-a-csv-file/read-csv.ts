import fs from 'node:fs';

export type Row = Record<string, string>;

// A stand-in for parse() from csv-parse/sync with
// { columns: true, skip_empty_lines: true }: the first line
// names the columns, empty lines are skipped. Plain values
// only, no quoted commas.
export function readCsv(file: string): Row[] {
  const lines = fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '');
  const [header, ...rows] = lines.map((line) => line.split(','));
  return rows.map((cells) =>
    Object.fromEntries(header.map((key, i) => [key, cells[i]])),
  );
}
