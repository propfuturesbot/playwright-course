import type { DetailedHTMLProps, HTMLAttributes } from 'react';

// Custom elements used by the playground. They are real web components with
// shadow roots, written without any library.

const BASE_STYLE = `
  :host { display: block; font: inherit; color: inherit; }
  * { box-sizing: border-box; }
  .box { border: 1px solid #d1d5db; border-radius: 6px; padding: 12px; background: #ffffff; }
  .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  label { font-weight: 600; }
  input { font: inherit; padding: 5px 8px; border: 1px solid #9ca3af; border-radius: 4px; width: 80px; }
  button { font: inherit; padding: 5px 12px; border: 1px solid #9ca3af; border-radius: 4px; background: #f9fafb; cursor: pointer; }
  button:focus-visible, input:focus-visible { outline: 2px solid #1d4ed8; outline-offset: 2px; }
  p { margin: 8px 0 0; }
  h3 { margin: 0 0 8px; font-size: 15px; }
`;

function html(root: ShadowRoot, markup: string): void {
  root.innerHTML = `<style>${BASE_STYLE}</style>${markup}`;
}

/** Open shadow root with an input and a button. */
class OrderlyCounter extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    html(
      root,
      `<div class="box">
        <div class="row">
          <label for="step">Step</label>
          <input id="step" type="number" value="1" min="1" max="10" />
          <button type="button" id="add">Add to count</button>
          <button type="button" id="reset">Reset count</button>
        </div>
        <p id="count">Count: 0</p>
      </div>`,
    );
    let count = 0;
    const output = root.getElementById('count') as HTMLParagraphElement;
    const step = root.getElementById('step') as HTMLInputElement;
    const show = () => {
      output.textContent = `Count: ${count}`;
      this.dispatchEvent(new CustomEvent('count-change', { detail: count, bubbles: true, composed: true }));
    };
    root.getElementById('add')?.addEventListener('click', () => {
      count += Number(step.value) || 1;
      show();
    });
    root.getElementById('reset')?.addEventListener('click', () => {
      count = 0;
      show();
    });
  }
}

/** Open shadow root; used inside <orderly-review>, so its root is nested. */
class OrderlyRating extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    const buttons = [1, 2, 3, 4, 5]
      .map((value) => `<button type="button" data-value="${value}" aria-pressed="false">${value} ${value === 1 ? 'star' : 'stars'}</button>`)
      .join('');
    html(root, `<div class="row" role="group" aria-label="Rating">${buttons}</div><p id="rating">No rating yet</p>`);
    const output = root.getElementById('rating') as HTMLParagraphElement;
    root.querySelectorAll('button').forEach((button) => {
      button.addEventListener('click', () => {
        root.querySelectorAll('button').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        output.textContent = `Rated ${button.textContent}`;
      });
    });
  }
}

/** Open shadow root that contains another component with its own shadow root. */
class OrderlyReview extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    html(
      root,
      `<div class="box">
        <h3>Review this order</h3>
        <orderly-rating></orderly-rating>
        <p><button type="button" id="send">Send review</button></p>
        <p id="sent"></p>
      </div>`,
    );
    root.getElementById('send')?.addEventListener('click', () => {
      (root.getElementById('sent') as HTMLParagraphElement).textContent = 'Review sent';
    });
  }
}

/** Closed shadow root: scripts outside (and locators) cannot reach inside. */
class OrderlyVault extends HTMLElement {
  #ready = false;

  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    const root = this.attachShadow({ mode: 'closed' });
    html(
      root,
      `<div class="box">
        <div class="row">
          <button type="button" id="reveal">Reveal code</button>
          <span id="code">Hidden</span>
        </div>
      </div>`,
    );
    root.getElementById('reveal')?.addEventListener('click', () => {
      (root.getElementById('code') as HTMLSpanElement).textContent = 'Code: ORD-7Q2K';
      // The page outside can only learn about it through this event.
      this.dispatchEvent(new CustomEvent('vault-revealed', { bubbles: true, composed: true }));
    });
  }
}

/** Open shadow root with a named slot and a default slot. */
class OrderlyCard extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    html(
      root,
      `<div class="box">
        <h3><slot name="title">Untitled card</slot></h3>
        <div><slot>No content</slot></div>
        <p><button type="button" id="toggle" aria-expanded="true">Collapse card</button></p>
      </div>`,
    );
    const body = root.querySelector('div > div') as HTMLDivElement;
    const toggle = root.getElementById('toggle') as HTMLButtonElement;
    toggle.addEventListener('click', () => {
      const collapsed = !body.hidden;
      body.hidden = collapsed;
      toggle.textContent = collapsed ? 'Expand card' : 'Collapse card';
      toggle.setAttribute('aria-expanded', String(!collapsed));
    });
  }
}

/** Open shadow root that holds an iframe (used on the frames page). */
class OrderlyFrameHost extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    html(
      root,
      `<iframe src="/frames/shadow-frame.html" title="Delivery note frame" width="100%" height="210"
        style="border: 1px solid #d1d5db; border-radius: 6px; background: #ffffff"></iframe>`,
    );
  }
}

const ELEMENTS: Record<string, CustomElementConstructor> = {
  'orderly-counter': OrderlyCounter,
  'orderly-rating': OrderlyRating,
  'orderly-review': OrderlyReview,
  'orderly-vault': OrderlyVault,
  'orderly-card': OrderlyCard,
  'orderly-frame-host': OrderlyFrameHost,
};

/** Registers the custom elements once. Safe to call many times. */
export function defineElements(): void {
  for (const [name, constructor] of Object.entries(ELEMENTS)) {
    if (!customElements.get(name)) customElements.define(name, constructor);
  }
}

type ElementProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'orderly-counter': ElementProps;
      'orderly-rating': ElementProps;
      'orderly-review': ElementProps;
      'orderly-vault': ElementProps;
      'orderly-card': ElementProps;
      'orderly-frame-host': ElementProps;
    }
  }
}
