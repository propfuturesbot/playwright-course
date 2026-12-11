import { useState } from 'react';
import { useLocation } from 'react-router';

export const CONSENT_COOKIE = 'orderly_consent';
export const CONSENT_STORAGE_KEY = 'orderly.consent';

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function hasConsentCookie(): boolean {
  return document.cookie.split(';').some((part) => part.trim().startsWith(`${CONSENT_COOKIE}=`));
}

/**
 * Cookie consent banner, fixed to the bottom of the window so it covers whatever is there
 * (and intercepts clicks on it) until a choice is made.
 *
 * Opt-in on purpose, so existing tests never meet it: it is asked for only when the URL has
 * `?consent=ask` (for the rest of this page load) or localStorage `orderly.consent` is "ask".
 * It never shows when the `orderly_consent` cookie exists or `orderly.consent` is "skip".
 * A choice writes the cookie: `orderly_consent=all` or `orderly_consent=essential`.
 */
export function ConsentBanner() {
  const location = useLocation();
  const askedByUrl = new URLSearchParams(location.search).get('consent') === 'ask';
  // Remember the URL switch while the app stays loaded, so the banner survives navigation.
  const [askedOnce, setAskedOnce] = useState(false);
  if (askedByUrl && !askedOnce) setAskedOnce(true);
  const [chosen, setChosen] = useState(false);

  const stored = readStorage();
  const asked = askedByUrl || askedOnce || stored === 'ask';
  if (!asked || stored === 'skip' || chosen || hasConsentCookie()) return null;

  const choose = (value: 'all' | 'essential') => {
    document.cookie = `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
    setChosen(true);
  };

  return (
    <section className="consent-banner" aria-label="Cookie consent">
      <p className="consent-text">
        Orderly uses an essential cookie to keep you signed in. With your consent it also stores optional cookies that
        remember layout choices.
      </p>
      <div className="consent-actions">
        <button type="button" className="button" onClick={() => choose('essential')}>
          Reject non-essential
        </button>
        <button type="button" className="button button-primary" onClick={() => choose('all')}>
          Accept all
        </button>
      </div>
    </section>
  );
}
