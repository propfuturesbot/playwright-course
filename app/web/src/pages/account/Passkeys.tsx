import { startRegistration } from '@simplewebauthn/browser';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router';
import { api, errorMessage } from '../../api/client';
import { useToast } from '../../components/Toasts';
import { formatDate } from '../../lib/format';
import { useLoad, useTitle } from '../../lib/hooks';

/** The signed-in user's passkeys: add one (navigator.credentials.create) or remove one. */
export function PasskeysPage() {
  useTitle('Passkeys');
  const toast = useToast();
  const list = useLoad('passkeys', () => api.passkeys());
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { challengeId, options } = await api.passkeyRegisterOptions();
      const response = await startRegistration({ optionsJSON: options });
      await api.passkeyRegister(challengeId, response, name.trim() || undefined);
      setName('');
      toast.success('Passkey added');
      list.reload();
    } catch (caught) {
      setError(
        caught instanceof Error && caught.name === 'NotAllowedError'
          ? 'No passkey was created. The request was cancelled or timed out.'
          : errorMessage(caught),
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string, label: string) => {
    try {
      await api.passkeyRemove(id);
      toast.success(`${label} removed`);
      list.reload();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  };

  const items = list.data?.items ?? [];
  return (
    <>
      <div className="page-header">
        <h1>Passkeys</h1>
      </div>
      <p className="page-intro">
        A passkey lets you sign in without a password, with your device&apos;s screen lock or a security key. Then use
        the <Link to="/login/passkey">passkey sign-in page</Link>.
      </p>
      <section className="panel" aria-labelledby="add-passkey-title">
        <h2 id="add-passkey-title">Add a passkey</h2>
        <form className="button-row" onSubmit={add}>
          <div className="field">
            <label htmlFor="passkey-name">Passkey name (optional)</label>
            <input id="passkey-name" value={name} maxLength={60} placeholder="Work laptop" onChange={(e) => setName(e.target.value)} />
          </div>
          <button type="submit" className="button button-primary" disabled={busy}>
            Add a passkey
          </button>
        </form>
        {error ? (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        ) : null}
      </section>
      <section className="panel" aria-labelledby="your-passkeys-title">
        <h2 id="your-passkeys-title">Your passkeys</h2>
        <div className="table-wrap" aria-busy={list.loading}>
          <table className="table">
            <caption className="visually-hidden">Your passkeys</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Added</th>
                <th scope="col">Last used</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((passkey) => (
                <tr key={passkey.id}>
                  <th scope="row">{passkey.name}</th>
                  <td>{formatDate(passkey.createdAt)}</td>
                  <td>{passkey.lastUsedAt ? formatDate(passkey.lastUsedAt) : 'Never'}</td>
                  <td>
                    <button
                      type="button"
                      className="button button-small"
                      aria-label={`Remove ${passkey.name}`}
                      onClick={() => void remove(passkey.id, passkey.name)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {list.data && items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No passkeys yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
