import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { api, setUnauthorizedHandler } from './api/client';
import type { Session } from './api/types';

interface AuthState {
  /** undefined until the session has been checked; null when signed out. */
  session: Session | null | undefined;
  setSession: (session: Session | null) => void;
  /**
   * Asks the server who is signed in (GET /api/me), once. Only the route
   * guard calls it, so the public pages (sign in, sign up, locators practice)
   * never make a request that answers 401.
   */
  loadSession: () => void;
  signOut: () => Promise<void>;
  /** True after "Sign out": the guard then goes to /login without `next`. */
  signedOut: boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const state = useContext(AuthContext);
  if (!state) throw new Error('useAuth must be used inside AuthProvider');
  return state;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<Session | null | undefined>(undefined);
  const [signedOut, setSignedOut] = useState(false);
  const started = useRef(false);

  const setSession = useCallback((value: Session | null) => {
    setSessionState(value);
    if (value) setSignedOut(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setSessionState(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const loadSession = useCallback(() => {
    if (started.current) return;
    started.current = true;
    api.me().then(
      (value) => setSessionState((current) => current ?? { user: value.user, workspace: value.workspace }),
      () => setSessionState((current) => current ?? null),
    );
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setSignedOut(true);
      setSessionState(null);
    }
  }, []);

  const value = useMemo(
    () => ({ session, setSession, loadSession, signOut, signedOut }),
    [session, setSession, loadSession, signOut, signedOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Only allows in-app paths as a redirect target. */
export function safeNext(next: string | null): string {
  if (next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login')) return next;
  return '/dashboard';
}

export function SessionLoading() {
  return <p className="page-loading">Loading Orderly...</p>;
}

/** Route guard: without a session, go to /login?next=<path>. */
export function RequireAuth() {
  const { session, loadSession, signedOut } = useAuth();
  const location = useLocation();
  useEffect(() => loadSession(), [loadSession]);
  if (session === undefined) return <SessionLoading />;
  if (session === null) {
    if (signedOut) return <Navigate to="/login" replace />;
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }
  return <Outlet />;
}
