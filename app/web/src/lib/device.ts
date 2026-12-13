// A tiny IndexedDB store for "this device" facts that are not secrets: the last account that signed in
// here with a passkey. It lets the passkey sign-in page greet the user, and it is the one thing Orderly
// keeps in IndexedDB (storageState saves IndexedDB only when asked with `indexedDB: true`).

const DB_NAME = 'orderly-device';
const STORE = 'device';
const LAST_PASSKEY = 'last-passkey';

export interface LastPasskey {
  email: string;
  name: string;
  at: string;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB failed to open'));
  });
}

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const request = action(db.transaction(STORE, mode).objectStore(STORE));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
      }).finally(() => db.close()),
  );
}

export function readLastPasskey(): Promise<LastPasskey | null> {
  return run<LastPasskey | undefined>('readonly', (store) => store.get(LAST_PASSKEY) as IDBRequest<LastPasskey | undefined>)
    .then((value) => value ?? null)
    .catch(() => null);
}

export function saveLastPasskey(value: LastPasskey): Promise<void> {
  return run('readwrite', (store) => store.put(value, LAST_PASSKEY)).then(
    () => undefined,
    () => undefined,
  );
}
