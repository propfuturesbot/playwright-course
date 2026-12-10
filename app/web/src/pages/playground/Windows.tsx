import { useEffect, useState } from 'react';
import { Exercise, PlaygroundPage } from './Index';

interface OAuthMessage {
  type: 'orderly:oauth';
  result: 'allowed' | 'denied';
  account?: string;
  code?: string;
}

function isOAuthMessage(data: unknown): data is OAuthMessage {
  return typeof data === 'object' && data !== null && (data as { type?: unknown }).type === 'orderly:oauth';
}

export function WindowsPage() {
  const [connection, setConnection] = useState('Not connected');
  const [blocked, setBlocked] = useState(false);

  // The popup posts its answer to this window before it closes.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !isOAuthMessage(event.data)) return;
      if (event.data.result === 'allowed') {
        setConnection(`Connected as ${String(event.data.account)} with ${String(event.data.code)}`);
      } else {
        setConnection('Connection denied');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const open = (url: string, name: string, features: string) => {
    const popup = window.open(url, name, features);
    setBlocked(popup === null);
  };

  return (
    <PlaygroundPage title="Tabs and popups" intro="Links and buttons that open another page.">
      <Exercise id="new-tab" title="Link that opens a new tab">
        <p>
          <a href="/frames/guide.html" target="_blank" rel="noopener">
            Open the user guide
          </a>{' '}
          <span className="muted">(opens in a new tab)</span>
        </p>
      </Exercise>

      <Exercise id="help-window" title="Button that opens a window">
        <button type="button" className="button" onClick={() => open('/frames/help.html', 'orderly-help', 'popup,width=480,height=560')}>
          Open help window
        </button>
      </Exercise>

      <Exercise id="oauth" title="Popup that returns a value">
        <p>The popup asks for permission, sends the answer back to this page and closes itself.</p>
        <button type="button" className="button" onClick={() => open('/frames/oauth.html', 'orderly-oauth', 'popup,width=480,height=420')}>
          Connect Ledgerline
        </button>
        <p className="result">{connection}</p>
      </Exercise>

      {blocked ? (
        <p className="notice notice-error" role="alert">
          The browser blocked the popup. Allow popups for this site and try again.
        </p>
      ) : null}
    </PlaygroundPage>
  );
}
