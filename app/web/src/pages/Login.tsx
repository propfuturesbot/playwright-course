import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import { safeNext, useAuth } from '../auth';
import { useTitle } from '../lib/hooks';

// Public demo credentials from the SPEC. They are test data, not secrets.
const DEMO_USERS = [
  { email: 'admin@orderly.test', role: 'Admin', note: 'can do everything' },
  { email: 'manager@orderly.test', role: 'Manager', note: 'can create and edit' },
  { email: 'viewer@orderly.test', role: 'Viewer', note: 'can only read' },
  { email: 'locked@orderly.test', role: 'Locked', note: 'sign-in is refused' },
];
const DEMO_PASSWORD = 'orderly123';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-layout">
      <header className="auth-header">
        <span className="brand">Orderly</span>
      </header>
      <main id="main" className="auth-main">
        {children}
      </main>
    </div>
  );
}

export function LoginPage() {
  useTitle('Sign in');
  const { session, setSession } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to={next} replace />;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await api.login(email.trim(), password);
      setSession({ user: result.user, workspace: result.workspace });
      navigate(next, { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        setError('Wrong email or password.');
      } else if (caught instanceof ApiError && caught.status === 423) {
        setError('This account is locked. Ask a workspace admin to unlock it.');
      } else {
        setError(errorMessage(caught));
      }
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1>Sign in</h1>
        <form onSubmit={onSubmit} noValidate>
          {error ? (
            <p className="notice notice-error" role="alert" id="login-error">
              {error}
            </p>
          ) : null}
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              aria-describedby={error ? 'login-error' : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              aria-describedby={error ? 'login-error' : undefined}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <button
            type="submit"
            className="button button-primary button-wide"
            disabled={busy || email.trim() === '' || password === ''}
          >
            Sign in
          </button>
        </form>
        <p className="auth-switch">
          New here? <Link to="/signup">Create a workspace</Link>
        </p>
      </div>

      <section className="auth-card demo-credentials" aria-labelledby="demo-title">
        <h2 id="demo-title">Demo accounts</h2>
        <p>
          These accounts are public test data. The password for all of them is <code>{DEMO_PASSWORD}</code>.
        </p>
        <table className="table table-compact">
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">What it can do</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_USERS.map((user) => (
              <tr key={user.email}>
                <td>
                  <code>{user.email}</code>
                </td>
                <td>{user.role}</td>
                <td>{user.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AuthLayout>
  );
}
