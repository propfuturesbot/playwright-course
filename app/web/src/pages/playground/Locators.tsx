import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { formatMoney } from '../../lib/format';
import { Exercise, PlaygroundPage } from './Index';

// Invented catalog. Only the first three cards carry a data-testid.
const CARDS = [
  { sku: 'DSK-100', name: 'Standing desk', price: 34900, testId: 'product-card-dsk-100' },
  { sku: 'CHR-210', name: 'Task chair', price: 18900, testId: 'product-card-chr-210' },
  { sku: 'LMP-330', name: 'Desk lamp', price: 4500, testId: 'product-card-lmp-330' },
  { sku: 'MON-440', name: 'Monitor arm', price: 7900, testId: null },
  { sku: 'KBD-550', name: 'Compact keyboard', price: 6400, testId: null },
  { sku: 'MAT-660', name: 'Desk mat', price: 2300, testId: null },
];

// A tiny inline picture (no network): three grey boxes on a floor plan.
const MAP_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='90' viewBox='0 0 160 90'%3E%3Crect width='160' height='90' fill='%23eef2ff'/%3E%3Crect x='12' y='12' width='40' height='28' fill='%2394a3b8'/%3E%3Crect x='62' y='12' width='40' height='28' fill='%2394a3b8'/%3E%3Crect x='12' y='50' width='90' height='28' fill='%2364748b'/%3E%3Crect x='114' y='12' width='34' height='66' fill='%231d4ed8'/%3E%3C/svg%3E";

const TEAMS = [
  { name: 'Team North', open: 4, closed: 12 },
  { name: 'Team South', open: 7, closed: 9 },
];

function AddressCard({ id, title }: { id: string; title: string }) {
  const [message, setMessage] = useState('Not changed');
  return (
    <section className="subpanel" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{title}</h3>
      <p>12 Harbor Lane, Springfield</p>
      <div className="button-row">
        <button type="button" className="button" onClick={() => setMessage(`Editing ${title.toLowerCase()}`)}>
          Edit
        </button>
        <button type="button" className="button" onClick={() => setMessage(`Saved ${title.toLowerCase()}`)}>
          Save
        </button>
      </div>
      <p className="result">{message}</p>
    </section>
  );
}

/**
 * The "Newsletter" sign-up in two markup versions. `?layout=v2` changes only the DOM structure,
 * ids and CSS classes; the visible text, roles and accessible names stay the same. So a CSS or
 * XPath locator written against v1 (`#nl-box .btn-primary.submit-js`) breaks on v2, while
 * `getByRole('region', { name: 'Newsletter' }).getByRole('button', { name: 'Subscribe' })` keeps working.
 */
function NewsletterSignup({ version }: { version: 'v1' | 'v2' }) {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    setResult(value === '' ? 'Enter an email address first' : `Subscribed ${value}`);
  };

  const message = <p className="result">{result ?? 'Not subscribed yet'}</p>;

  if (version === 'v1') {
    // v1: the "legacy" markup, an id- and class-heavy div soup.
    return (
      <section id="nl-section" className="newsletter-v1 subpanel" aria-labelledby="nl-title">
        <div id="nl-box" className="newsletter-box">
          <div className="nl-header">
            <h3 id="nl-title" className="nl-title">
              Newsletter
            </h3>
          </div>
          <form id="nl-form" className="nl-form" onSubmit={onSubmit} noValidate>
            <div className="nl-row form-row">
              <div className="nl-col">
                <label htmlFor="nl-email" className="nl-label">
                  Email address
                </label>
              </div>
              <div className="nl-col">
                <input
                  id="nl-email"
                  className="form-input nl-input"
                  type="email"
                  autoComplete="off"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
            </div>
            <div className="nl-row nl-actions">
              <button type="submit" className="btn-primary submit-js">
                Subscribe
              </button>
            </div>
          </form>
          <div className="nl-footer">{message}</div>
        </div>
      </section>
    );
  }

  // v2: the same content after a "redesign": new class names, new ids, other wrappers.
  return (
    <section className="signup-card" aria-labelledby="newsletter-heading">
      <header className="signup-card__header">
        <h3 id="newsletter-heading">Newsletter</h3>
      </header>
      <form className="signup-card__form" onSubmit={onSubmit} noValidate>
        <p className="signup-card__field">
          <label htmlFor="newsletter-email">Email address</label>
          <span className="signup-card__control">
            <input
              id="newsletter-email"
              className="signup-card__input"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </span>
        </p>
        <footer className="signup-card__footer">
          <button type="submit" className="button button-primary signup-card__submit">
            Subscribe
          </button>
        </footer>
      </form>
      {message}
    </section>
  );
}

export function LocatorsPage() {
  const [params] = useSearchParams();
  const layout = params.get('layout') === 'v2' ? 'v2' : 'v1';
  const [cart, setCart] = useState<string[]>([]);
  const [feedback, setFeedback] = useState(false);
  const [coupon, setCoupon] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  const [viewed, setViewed] = useState<string | null>(null);

  return (
    <PlaygroundPage
      title="Locators practice"
      intro="Find each element with the locator its heading names. This page is public: it works without signing in."
    >
      <Exercise id="same-name" title="Same name, different regions">
        <p>Both regions have an Edit and a Save button. Scope the locator to one region first.</p>
        <div className="two-columns">
          <AddressCard id="billing" title="Billing address" />
          <AddressCard id="shipping" title="Shipping address" />
        </div>
      </Exercise>

      <Exercise id="one-each" title="One of each locator">
        <div className="locator-grid">
          <div>
            <h3>By role</h3>
            <button type="button" className="button" onClick={() => setFeedback(true)}>
              Send feedback
            </button>
            {feedback ? <p className="result">Feedback sent</p> : null}
          </div>
          <div>
            <h3>By label</h3>
            <label htmlFor="promo-code">Promo code</label>
            <input id="promo-code" type="text" autoComplete="off" />
          </div>
          <div>
            <h3>By placeholder</h3>
            {/* On purpose this field has a placeholder and no label. */}
            <input type="text" placeholder="Search the catalog" autoComplete="off" />
          </div>
          <div>
            <h3>By alt text</h3>
            <img src={MAP_IMAGE} alt="Warehouse floor plan" width={160} height={90} />
          </div>
          <div>
            <h3>By title</h3>
            <span title="Stock keeping unit" className="has-title">
              SKU
            </span>
          </div>
          <div>
            <h3>By test id</h3>
            <div data-testid="build-info" className="build-info">
              Build 0.1.0
            </div>
          </div>
        </div>
      </Exercise>

      <Exercise id="cards" title="Product cards">
        <p>Every card has the same Add to cart button. Filter the cards, then click.</p>
        <ul className="card-grid" aria-label="Products">
          {CARDS.map((card) => (
            <li key={card.sku} className="product-card" data-testid={card.testId ?? undefined}>
              <h3>{card.name}</h3>
              <p className="muted">{card.sku}</p>
              <p>{formatMoney(card.price)}</p>
              <button type="button" className="button" onClick={() => setCart((items) => [...items, card.name])}>
                Add to cart
              </button>
            </li>
          ))}
        </ul>
        <p className="result">
          Cart: {cart.length} {cart.length === 1 ? 'item' : 'items'}
          {cart.length > 0 ? ` (${cart.join(', ')})` : ''}
        </p>
      </Exercise>

      <Exercise id="hidden" title="Hidden duplicates">
        <p>Two Apply coupon buttons exist in the page, but only one is visible.</p>
        {/* A hidden copy, like a layout for small screens that stays in the page. */}
        <div style={{ display: 'none' }}>
          <button type="button" className="button">
            Apply coupon
          </button>
          <p>Coupon applied</p>
        </div>
        <button type="button" className="button" onClick={() => setCoupon(true)}>
          Apply coupon
        </button>
        {coupon ? <p className="result">Coupon applied</p> : null}
      </Exercise>

      <Exercise id="nested" title="Nested structure with repeated text">
        <p>The words Open and Closed appear in each team. Chain locators from the team down.</p>
        <ul className="team-list" aria-label="Teams">
          {TEAMS.map((team) => (
            <li key={team.name}>
              <h3>{team.name}</h3>
              <ul aria-label={`${team.name} tickets`}>
                <li>
                  <span>Open</span> <span className="muted">{team.open} tickets</span>{' '}
                  <button type="button" className="button button-small" onClick={() => setViewed(`${team.name}: Open`)}>
                    View
                  </button>
                </li>
                <li>
                  <span>Closed</span> <span className="muted">{team.closed} tickets</span>{' '}
                  <button type="button" className="button button-small" onClick={() => setViewed(`${team.name}: Closed`)}>
                    View
                  </button>
                </li>
              </ul>
            </li>
          ))}
        </ul>
        <p className="result">{viewed ? `Viewing ${viewed}` : 'Nothing viewed'}</p>
      </Exercise>

      <Exercise id="custom-attribute" title="Custom test attribute">
        <p>
          This section marks its elements with <code>data-qa</code> instead of <code>data-testid</code>.
        </p>
        <div className="two-columns">
          <div className="subpanel" data-qa="plan-basic">
            <h3>Basic plan</h3>
            <p>3 users, 100 orders a month</p>
            <button type="button" className="button" data-qa="choose-basic" onClick={() => setPlan('Basic')}>
              Choose plan
            </button>
          </div>
          <div className="subpanel" data-qa="plan-team">
            <h3>Team plan</h3>
            <p>20 users, 5,000 orders a month</p>
            <button type="button" className="button" data-qa="choose-team" onClick={() => setPlan('Team')}>
              Choose plan
            </button>
          </div>
        </div>
        <p className="result" data-qa="plan-result">
          {plan ? `${plan} plan chosen` : 'No plan chosen'}
        </p>
      </Exercise>

      <Exercise id="markup-versions" title="Markup versions">
        <p>
          The sign-up below exists in two markup versions. Layout {layout} is shown. The text, roles and names stay the
          same; only the HTML structure and CSS classes change.
        </p>
        <p>
          {layout === 'v1' ? (
            <Link to="?layout=v2">Switch to layout v2</Link>
          ) : (
            <Link to="?layout=v1">Switch to layout v1</Link>
          )}
        </p>
        <NewsletterSignup key={layout} version={layout} />
      </Exercise>
    </PlaygroundPage>
  );
}
