// Service worker of the offline catalog (scope /offline/).
// install: saves the page, its script and its styles. activate: takes control of open pages at once.
// fetch: the page and the catalog API go network first; when the network fails, the saved copy is used and
// marked with "x-orderly-source: cache". Every other request is left alone.

const CACHE = 'orderly-offline-v1';
const SHELL = ['/offline/', '/offline/offline.js', '/offline/offline.css'];
const CATALOG = '/api/store/products';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (!cached) throw error;
    const headers = new Headers(cached.headers);
    headers.set('x-orderly-source', 'cache');
    return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers });
  }
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/offline/') || url.pathname === CATALOG) {
    event.respondWith(networkFirst(event.request));
  }
});
