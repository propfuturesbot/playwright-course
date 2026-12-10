// `npm start`: build the web app when its dist folder is missing, then start the server,
// which serves both the API and the built web app on one port.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { finished, forwardSignals, hasWorkspace, npmRun, root, startServer } from './lib.mjs';

const built = () => existsSync(path.join(root, 'web', 'dist', 'index.html'));

if (!built() && hasWorkspace('web')) {
  console.log('[orderly] web/dist is missing: building the web app first');
  const code = await finished(npmRun('build', 'web'));
  if (code !== 0 || !built()) {
    console.warn('[orderly] The web app could not be built. Starting the API only.');
  }
}

const server = startServer();
forwardSignals([server]);
process.exit(await finished(server));
