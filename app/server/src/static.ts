import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { Context } from 'hono';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

const NOT_BUILT = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Orderly: web app not built</title></head>
  <body style="font-family: system-ui, sans-serif; margin: 40px">
    <h1>The web app is not built</h1>
    <p>The API is running, but there is no built web app yet. Run <code>npm run build</code> in the <code>app</code> folder, then reload.</p>
    <p>API docs: <a href="/api/docs">/api/docs</a></p>
  </body>
</html>
`;

async function isFile(file: string): Promise<boolean> {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}

async function send(c: Context, file: string, cacheControl: string): Promise<Response> {
  const data = await readFile(file);
  return c.body(new Uint8Array(data).buffer, 200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': cacheControl,
  });
}

/** The file a URL path points at inside `rootDir`, or null when there is none or it would leave the folder. */
async function findFile(rootDir: string, pathname: string): Promise<string | null> {
  const root = path.resolve(rootDir);
  const target = path.resolve(root, `.${path.posix.normalize(`/${pathname.replace(/\\/g, '/')}`)}`);
  if (target === root || !target.startsWith(root + path.sep)) return null;
  if (await isFile(target)) return target;
  const nested = path.join(target, 'index.html');
  return (await isFile(nested)) ? nested : null;
}

/**
 * Serves the built single-page app from `webDist`: real files first, then `index.html` for
 * client-side routes. A path that looks like a missing file (it has an extension) is a 404.
 * Files of `webPublic` (the web app's unbuilt static folder) are served too, so the frame and
 * help documents work behind the dev proxy before the first build.
 */
export async function serveWeb(c: Context, webDist: string, webPublic?: string): Promise<Response> {
  let pathname: string;
  try {
    pathname = decodeURIComponent(c.req.path);
  } catch {
    return c.text('Bad request', 400);
  }
  if (pathname.includes('\0')) return c.text('Bad request', 400);

  const built = await findFile(webDist, pathname);
  if (built) return send(c, built, pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');
  const unbuilt = webPublic ? await findFile(webPublic, pathname) : null;
  if (unbuilt) return send(c, unbuilt, 'no-cache');

  const index = path.join(webDist, 'index.html');
  if (!(await isFile(index))) return c.html(NOT_BUILT, 503);
  if (path.extname(pathname) !== '') return c.text('Not found', 404);
  return send(c, index, 'no-cache');
}
