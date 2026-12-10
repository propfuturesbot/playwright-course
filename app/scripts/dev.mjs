// `npm run dev`: the API server in watch mode plus the web dev server (when the web workspace
// has a `dev` script). Open the address the web dev server prints; it proxies /api to the API.
import { finished, forwardSignals, hasWorkspace, npmRun, startServer } from './lib.mjs';

const children = [startServer({ watch: true })];
if (hasWorkspace('web')) children.push(npmRun('dev', 'web'));
forwardSignals(children);

// When one of them stops, stop the other and exit with the same code.
const code = await Promise.race(children.map(finished));
for (const child of children) if (child.exitCode === null) child.kill();
process.exit(code);
