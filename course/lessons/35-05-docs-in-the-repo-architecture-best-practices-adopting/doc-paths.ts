import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// A backticked word with a slash or a file ending is a path.
const PATH = new RegExp(
  '`([\\w./-]+/[\\w./-]+|[\\w.-]+\\.(?:ts|mjs|json|yml|md))`',
  'g',
);

export function referencedPaths(doc: string): string[] {
  const text = readFileSync(doc, 'utf8');
  return [...text.matchAll(PATH)].map((match) => match[1]);
}

// A path counts if it exists next to the doc or from the repo root.
export function missingPaths(doc: string, repo: string): string[] {
  return referencedPaths(doc).filter(
    (path) =>
      !existsSync(join(dirname(doc), path)) &&
      !existsSync(join(repo, path)),
  );
}
