import { useEffect, useState } from 'react';
import { defineElements } from '../../elements';
import { Exercise, PlaygroundPage } from './Index';

defineElements();

interface PaymentMessage {
  type: 'orderly:payment';
  cardName: string;
}

function isPaymentMessage(data: unknown): data is PaymentMessage {
  return typeof data === 'object' && data !== null && (data as { type?: unknown }).type === 'orderly:payment';
}

export function FramesPage() {
  const [payment, setPayment] = useState<string | null>(null);

  // The payment frame posts a message to this page when Pay is pressed.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (isPaymentMessage(event.data)) setPayment(String(event.data.cardName));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <PlaygroundPage title="Frames practice" intro="Every frame document is served by this app from /frames.">
      <Exercise id="payment" title="Payment frame">
        <p>The form lives in an iframe. After Pay, the frame tells this page.</p>
        <iframe className="frame" src="/frames/payment.html" title="Payment form" width="100%" height="230" />
        <p className="result">{payment === null ? 'Waiting for payment' : `Payment accepted from ${payment}`}</p>
      </Exercise>

      <Exercise id="nested" title="Nested frames">
        <p>The outer frame holds an inner frame. The button is two levels deep.</p>
        <iframe className="frame" src="/frames/outer.html" title="Outer frame" width="100%" height="290" />
      </Exercise>

      <Exercise id="shadow-frame" title="Frame inside a shadow root">
        <p>This iframe sits inside the open shadow root of a custom element.</p>
        <orderly-frame-host />
      </Exercise>
    </PlaygroundPage>
  );
}
