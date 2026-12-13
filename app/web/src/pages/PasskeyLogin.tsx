import { startAuthentication } from '@simplewebauthn/browser';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import { safeNext, useAuth } from '../auth';
import { type LastPasskey, readLastPasskey, saveLastPasskey } from '../lib/device';
import { useTitle } from '../lib/hooks';
import { AuthLayout } from './Login';

/** Sign in with a passkey: no email, no password. The browser offers the passkeys it holds for this site. */
export function PasskeyLoginPage() {
  useTitle('Sign in with a passkey');
  const { session, setSession } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<LastPasskey | null>(null);

  useEffect(() => {
    void readLastPasskey().then(setLast);
  }, []);

  if (session) return <Navigate to={next} replace />;

  const signIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const { challengeId, options } = await api.passkeyLoginOptions();
      const response = await startAuthentication({ optionsJSON: options });
      const result = await api.passkeyLogin(challengeId, response);
      await saveLastPasskey({ email: result.user.email, name: result.user.name, at: new Date().toISOString() });
      setSession({ user: result.user, workspace: result.workspace });
      navigate(next, { replace: true });
    } catch (caught) {
      if (caught instanceof Error && caught.name === 'NotAllowedError') {
        setError('No passkey was used. The request was cancelled or timed out.');
      } else if (caught instanceof ApiError && caught.status === 401) {
        setError('This passkey is not registered with Orderly.');
      } else {
        setError(errorMessage(caught));
      }
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1>Sign in with a passkey</h1>
        <p className="auth-intro">
          No email, no password. Add a passkey first while signed in, on the Passkeys page (/account/passkeys).
        </p>
        {last ? (
          <p className="notice" data-testid="last-passkey">
            Last passkey sign-in on this device: {last.email}
          </p>
        ) : null}
        {error ? (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          className="button button-primary button-wide auth-submit"
          disabled={busy}
          onClick={() => void signIn()}
        >
          Use a passkey
        </button>
        <p className="auth-switch">
          <Link to="/login">Sign in with email and password</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
