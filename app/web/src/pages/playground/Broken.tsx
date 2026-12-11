import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { Exercise, PlaygroundPage } from './Index';

export const CLOSED_PORT_URL = 'http://127.0.0.1:47/orderly-unreachable';

/**
 * A page that misbehaves on purpose, for lessons about page events and the
 * trace viewer. Everything here is intended.
 */
export function BrokenPage() {
  const [apiResult, setApiResult] = useState('Pending');
  const [imageResult, setImageResult] = useState('Pending');
  const [networkResult, setNetworkResult] = useState('Not sent');

  // Nothing listens on port 47 of this machine, so the connection is refused (no HTTP answer at all).
  const callClosedPort = () => {
    setNetworkResult('Sending...');
    fetch(CLOSED_PORT_URL, { cache: 'no-store' }).then(
      () => setNetworkResult('Unexpected answer'),
      () => setNetworkResult('Failed: no answer from the server'),
    );
  };

  useEffect(() => {
    console.error('Orderly broken page: this console error is intentional.');
    console.warn('Orderly broken page: this console warning is intentional.');

    // An uncaught error, one second after load.
    const timer = window.setTimeout(() => {
      throw new Error('Orderly broken page: this uncaught error is intentional.');
    }, 1000);

    // An API call that the server is told to fail with status 500.
    let live = true;
    api.failingCall().then(
      () => {
        if (live) setApiResult('Unexpected success');
      },
      (error: unknown) => {
        if (live) setApiResult(error instanceof Error ? `Failed: ${error.message}` : 'Failed');
      },
    );

    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <PlaygroundPage title="Broken page" intro="This page fails on purpose. Open the browser console and the network panel.">
      <Exercise id="console" title="Console messages">
        <p>On load this page logs one console error and one console warning.</p>
      </Exercise>
      <Exercise id="uncaught" title="Uncaught error">
        <p>One second after load the page throws an error that nothing catches.</p>
      </Exercise>
      <Exercise id="failed-image" title="Image that returns 404">
        <img
          src="/api/missing-chart.png"
          alt="Sales chart"
          width={160}
          height={90}
          onError={() => setImageResult('Image failed to load')}
          onLoad={() => setImageResult('Image loaded')}
        />
        <p className="result">Image request: {imageResult}</p>
      </Exercise>
      <Exercise id="failed-api" title="API call that returns 500">
        <p className="result">API request: {apiResult}</p>
      </Exercise>
      <Exercise id="network-failure" title="Request that fails at network level">
        <p>
          A 404 or a 500 is still an answer. This button calls a closed port on this machine, so there is no answer at
          all and the browser reports a failed request (the <code>requestfailed</code> event). It runs only on click,
          so loading this page stays free of failed requests.
        </p>
        <button type="button" className="button" onClick={callClosedPort}>
          Call a closed port
        </button>
        <p className="result" role="status">
          Network request: {networkResult}
        </p>
      </Exercise>
    </PlaygroundPage>
  );
}
