// The offline catalog page. It registers /offline/sw.js (scope /offline/), waits until the worker controls
// the page, then loads the catalog. The worker answers from the network when it can and from its cache when
// it cannot; a cached answer carries the header "x-orderly-source: cache".

// The worker's scope is /offline/ (with the slash); without it the page would never be controlled.
if (location.pathname === '/offline') location.replace('/offline/');

const statusEl = document.getElementById('sw-status');
const sourceEl = document.getElementById('source');
const networkEl = document.getElementById('network');
const rows = document.getElementById('products');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function showNetwork() {
  networkEl.textContent = navigator.onLine ? 'Network: online' : 'Network: offline';
}
window.addEventListener('online', showNetwork);
window.addEventListener('offline', showNetwork);
showNetwork();

function render(items) {
  rows.replaceChildren(
    ...items.map((product) => {
      const tr = document.createElement('tr');
      const name = document.createElement('th');
      name.scope = 'row';
      name.textContent = product.name;
      const category = document.createElement('td');
      category.textContent = product.category;
      const price = document.createElement('td');
      price.className = 'numeric';
      price.textContent = money.format(product.price / 100);
      tr.append(name, category, price);
      return tr;
    }),
  );
}

async function loadCatalog() {
  try {
    const response = await fetch('/api/store/products?pageSize=8&sort=name');
    if (!response.ok) throw new Error(`status ${response.status}`);
    const body = await response.json();
    render(body.items);
    sourceEl.textContent =
      response.headers.get('x-orderly-source') === 'cache'
        ? 'You are offline. Showing the saved catalog.'
        : 'Catalog loaded from the network.';
  } catch {
    sourceEl.textContent = 'The catalog could not be loaded.';
  }
}

async function start() {
  if (!('serviceWorker' in navigator)) {
    statusEl.textContent = 'Service worker: not available in this browser';
    await loadCatalog();
    return;
  }
  try {
    await navigator.serviceWorker.register('/offline/sw.js', { scope: '/offline/' });
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
    }
    statusEl.textContent = 'Service worker: active';
  } catch {
    statusEl.textContent = 'Service worker: failed to start';
  }
  await loadCatalog();
}

void start();
