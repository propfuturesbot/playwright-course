// Usage: node scripts/run.mjs <script>
// Runs `npm run <script>` in every workspace that exists and has that script, one after the
// other. Stops at the first failure.
import { WORKSPACES, finished, hasWorkspace, npmRun } from './lib.mjs';

const script = process.argv[2];
if (!script) {
  console.error('Usage: node scripts/run.mjs <script>');
  process.exit(2);
}

for (const workspace of WORKSPACES) {
  if (!hasWorkspace(workspace)) {
    console.log(`[orderly] ${workspace}: not there yet, skipped`);
    continue;
  }
  console.log(`[orderly] ${workspace}: npm run ${script}`);
  const code = await finished(npmRun(script, workspace));
  if (code !== 0) process.exit(code);
}
