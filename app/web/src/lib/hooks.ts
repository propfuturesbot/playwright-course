import { useCallback, useEffect, useEffectEvent, useState } from 'react';

/** Sets document.title to "<Page> · Orderly". */
export function useTitle(page: string): void {
  useEffect(() => {
    document.title = `${page} · Orderly`;
  }, [page]);
}

/** Returns the value after it has stopped changing for `ms` milliseconds. */
export function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

interface LoadState<T> {
  key: string;
  data: T | undefined;
  error: unknown;
}

export interface Loaded<T> {
  /** The last loaded data. Stays visible while a newer request is running. */
  data: T | undefined;
  error: unknown;
  /** True until the request for the current key has finished. */
  loading: boolean;
  reload: () => void;
}

/**
 * Loads data whenever `key` changes. `key` must describe everything the
 * loader depends on (ids, filters, page...).
 */
export function useLoad<T>(key: string, load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<LoadState<T>>({ key: '', data: undefined, error: undefined });
  const [nonce, setNonce] = useState(0);
  const run = useEffectEvent(load);
  const fullKey = `${key}#${nonce}`;

  useEffect(() => {
    let live = true;
    run().then(
      (data) => {
        if (live) setState({ key: fullKey, data, error: undefined });
      },
      (error: unknown) => {
        if (live) setState((previous) => ({ key: fullKey, data: previous.data, error }));
      },
    );
    return () => {
      live = false;
    };
  }, [fullKey]);

  const reload = useCallback(() => setNonce((value) => value + 1), []);
  const current = state.key === fullKey;
  return { data: state.data, error: current ? state.error : undefined, loading: !current, reload };
}

/** The browser clock, read once when the component mounts. */
export function useNow(): number {
  const [now] = useState(() => Date.now());
  return now;
}
