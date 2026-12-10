// Helpers shared by the root scripts. Plain Node, no shell syntax, so they run the same on
// macOS, Windows and Linux.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Absolute path of the `app/` folder. */
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const WORKSPACES = ['server', 'web'];

/** A workspace counts only when its package.json exists (the web app may not be there yet). */
export const hasWorkspace = (name) => existsSync(path.join(root, name, 'package.json'));

/** Starts a child process that shares this terminal. */
export function start(command, args, options = {}) {
  return spawn(command, args, { cwd: root, stdio: 'inherit', ...options });
}

/** Resolves with the exit code of a child process. */
export function finished(child) {
  return new Promise((resolve) => {
    child.on('error', (err) => {
      console.error(err.message);
      resolve(1);
    });
    child.on('exit', (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}

/** Starts `npm <args>`. Uses the npm that started this script when there is one. */
export function npm(args) {
  const cli = process.env.npm_execpath;
  if (cli && /npm-cli\.js$/.test(cli)) return start(process.execPath, [cli, ...args]);
  // Run directly with `node scripts/...`: npm is a .cmd file on Windows and needs a shell there.
  return start('npm', args, { shell: process.platform === 'win32' });
}

/** Starts `npm run <script>` in one workspace. Does nothing when the workspace has no such script. */
export const npmRun = (script, workspace) => npm(['run', script, '-w', workspace, '--if-present']);

/** Starts the API server. `watch` restarts it when a source file changes. */
export function startServer({ watch = false } = {}) {
  const args = ['--disable-warning=ExperimentalWarning', '--import', 'tsx'];
  if (watch) args.push('--watch');
  args.push(path.join('src', 'main.ts'));
  return start(process.execPath, args, { cwd: path.join(root, 'server') });
}

/** Ctrl+C and `kill` stop the children too, and this process exits with their code. */
export function forwardSignals(children) {
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      for (const child of children) if (child.exitCode === null) child.kill(signal);
    });
  }
}
