import { useEffect, useRef, useState } from 'react';
import { defineElements } from '../../elements';
import { Exercise, PlaygroundPage } from './Index';

defineElements();

export function ShadowPage() {
  const counterRef = useRef<HTMLElement>(null);
  const vaultRef = useRef<HTMLElement>(null);
  const [count, setCount] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Custom events cross the shadow boundary because they are "composed".
  useEffect(() => {
    const counter = counterRef.current;
    const vault = vaultRef.current;
    const onCount = (event: Event) => setCount(Number((event as CustomEvent<number>).detail));
    const onReveal = () => setRevealed(true);
    counter?.addEventListener('count-change', onCount);
    vault?.addEventListener('vault-revealed', onReveal);
    return () => {
      counter?.removeEventListener('count-change', onCount);
      vault?.removeEventListener('vault-revealed', onReveal);
    };
  }, []);

  return (
    <PlaygroundPage title="Web components" intro="Custom elements with shadow roots. The content inside a shadow root is not part of the page's own DOM tree.">
      <Exercise id="open-shadow" title="Open shadow root">
        <p>The input and both buttons live inside the shadow root of one custom element.</p>
        <orderly-counter ref={counterRef} />
        <p className="result">The page heard: count is {count}</p>
      </Exercise>

      <Exercise id="nested-shadow" title="Nested shadow roots">
        <p>The star buttons are in a shadow root that is inside another shadow root.</p>
        <orderly-review />
      </Exercise>

      <Exercise id="closed-shadow" title="Closed shadow root">
        <p>This shadow root is closed. Locators cannot look inside it.</p>
        <orderly-vault ref={vaultRef} />
        <p className="result">{revealed ? 'The page heard: code revealed' : 'The page heard nothing yet'}</p>
      </Exercise>

      <Exercise id="slots" title="Slots">
        <p>The title and the text below are written in the page and shown through slots of the card.</p>
        <orderly-card>
          <span slot="title">Shipping update</span>
          <p>Your parcel left the warehouse this morning.</p>
          <button type="button" className="button">
            Track parcel
          </button>
        </orderly-card>
      </Exercise>
    </PlaygroundPage>
  );
}
