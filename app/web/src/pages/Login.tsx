import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import { safeNext, useAuth } from '../auth';
import { ArrowRight, LogoMark, Search } from '../components/Icons';
import { ThemeSwitch } from '../components/ThemeSwitch';
import { useTitle } from '../lib/hooks';

// Public demo credentials from the SPEC. They are test data, not secrets.
const DEMO_USERS = [
  { email: 'admin@orderly.test', role: 'Admin', note: 'can do everything' },
  { email: 'manager@orderly.test', role: 'Manager', note: 'can create and edit' },
  { email: 'viewer@orderly.test', role: 'Viewer', note: 'can only read' },
  { email: 'locked@orderly.test', role: 'Locked', note: 'sign-in is refused' },
];
const DEMO_PASSWORD = 'orderly123';

const SHOWCASE = [
  { slug: 'furniture', title: 'Furniture', tone: 'auth-card-peach' },
  { slug: 'electronics', title: 'Electronics', tone: 'auth-card-lilac' },
];

/**
 * Sign-in and sign-up frame: a split screen. Left, a teal showcase panel (decoration plus two
 * category cards and a search that lead into the shop); right, the form column with the theme switch.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-page">
      <aside className="auth-panel" aria-label="The Orderly store">
        <Link to="/" className="brand auth-panel-brand" aria-label="Orderly store home">
          <LogoMark size={34} />
          <span aria-hidden="true">Orderly</span>
        </Link>
        <p className="auth-headline">
          Kit out the office.
          <br />
          Track every order.
          <br />
          Ship it all together.
        </p>
        <p className="auth-lede">Desks, chairs, electronics and software seats for small teams, with a back office to run it.</p>
        <form className="auth-search" action="/shop" method="get" role="search" aria-label="Store">
          <label htmlFor="auth-search" className="visually-hidden">
            Find a product
          </label>
          <Search size={20} />
          <input id="auth-search" name="q" type="search" placeholder="Find a product, like a task chair" />
          <button type="submit" className="auth-search-go" aria-label="Find">
            <ArrowRight size={20} />
          </button>
        </form>
        <ul className="auth-cards">
          {SHOWCASE.map((card) => (
            <li key={card.slug}>
              <Link to={`/shop?category=${card.slug}`} className={`auth-card-link ${card.tone}`}>
                <span className="auth-card-title">{card.title}</span>
                <img src={`/products/cat-${card.slug}.webp`} alt="" width={220} height={220} />
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/shop" className="auth-panel-more">
          Browse the whole store <ArrowRight size={20} />
        </Link>
      </aside>
      <div className="auth-col">
        <div className="auth-topbar">
          <Link to="/" className="brand auth-topbar-brand" aria-label="Orderly home">
            <LogoMark size={28} />
            <span aria-hidden="true">Orderly</span>
          </Link>
          <ThemeSwitch />
        </div>
        <main id="main" className="auth-main">
          {children}
        </main>
      </div>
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
  // Second step for a user with a TOTP second factor: the server's challenge and the typed code.
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState('');

  if (session) return <Navigate to={next} replace />;

  const onSubmitCode = async (event: FormEvent) => {
    event.preventDefault();
    if (!challenge) return;
    setBusy(true);
    setError(null);
    try {
      const result = await api.loginTotp(challenge, code.trim());
      setSession({ user: result.user, workspace: result.workspace });
      navigate(next, { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'challenge_expired') {
        setChallenge(null);
        setPassword('');
        setError('This sign-in has expired. Sign in again.');
      } else if (caught instanceof ApiError && caught.status === 401) {
        setError('Wrong code. Try again.');
      } else {
        setError(errorMessage(caught));
      }
      setCode('');
      setBusy(false);
    }
  };

  const startOver = () => {
    setChallenge(null);
    setCode('');
    setPassword('');
    setError(null);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await api.login(email.trim(), password);
      if ('secondFactor' in result) {
        setChallenge(result.challenge);
        setBusy(false);
        return;
      }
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
        {challenge ? (
          <>
            <p className="auth-intro">
              Your account has two-step verification. Enter the 6-digit code from your authenticator app.
            </p>
            <form onSubmit={onSubmitCode} noValidate>
              {error ? (
                <p className="notice notice-error" role="alert" id="login-error">
                  {error}
                </p>
              ) : null}
              <div className="field">
                <label htmlFor="login-code">Authentication code</label>
                <input
                  id="login-code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  autoFocus
                  value={code}
                  aria-describedby={error ? 'login-error' : undefined}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                />
              </div>
              <button
                type="submit"
                className="button button-primary button-wide auth-submit"
                disabled={busy || code.length !== 6}
              >
                Verify
              </button>
            </form>
            <p className="auth-switch">
              Not you?{' '}
              <button type="button" className="link-button" onClick={startOver}>
                Use another account
              </button>
            </p>
          </>
        ) : (
          <>
        <p className="auth-intro">Staff sign in to the back office: customers, orders and tasks.</p>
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
            className="button button-primary button-wide auth-submit"
            disabled={busy || email.trim() === '' || password === ''}
          >
            Sign in
          </button>
        </form>
        <p className="auth-switch">
          New here? <Link to="/signup">Create a workspace</Link>
        </p>
          </>
        )}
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
                  {/* A line-break opportunity after "@" only; the text stays the same. */}
                  <code>
                    {user.email.split('@')[0]}@<wbr />
                    {user.email.split('@')[1]}
                  </code>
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
