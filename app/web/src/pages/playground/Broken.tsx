import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { Exercise, PlaygroundPage } from './Index';

/**
 * A page that misbehaves on purpose, for lessons about page events and the
 * trace viewer. Everything here is intended.
 */
export function BrokenPage() {
  const [apiResult, setApiResult] = useState('Pending');
  const [imageResult, setImageResult] = useState('Pending');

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
    </PlaygroundPage>
  );
}
