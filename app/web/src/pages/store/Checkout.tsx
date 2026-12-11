import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { ApiError, api, errorMessage } from '../../api/client';
import { FieldError } from '../../components/Controls';
import { Shield } from '../../components/Icons';
import { COUNTRIES } from '../../lib/countries';
import { formatMoney } from '../../lib/format';
import { useTitle } from '../../lib/hooks';
import { itemsLabel, useCart } from '../../store/cart';

type Field = 'name' | 'email' | 'line1' | 'city' | 'postcode' | 'country' | 'cardNumber' | 'expiry' | 'cvc';
type Errors = Partial<Record<Field, string>>;

const FIELDS: Array<{ field: Field; id: string; label: string }> = [
  { field: 'name', id: 'checkout-name', label: 'Full name' },
  { field: 'email', id: 'checkout-email', label: 'Email for the receipt' },
  { field: 'line1', id: 'checkout-line1', label: 'Street address' },
  { field: 'city', id: 'checkout-city', label: 'City' },
  { field: 'postcode', id: 'checkout-postcode', label: 'Postcode' },
  { field: 'country', id: 'checkout-country', label: 'Country' },
  { field: 'cardNumber', id: 'checkout-card', label: 'Card number' },
  { field: 'expiry', id: 'checkout-expiry', label: 'Expiry (MM/YY)' },
  { field: 'cvc', id: 'checkout-cvc', label: 'Security code (CVC)' },
];
const ID: Record<Field, string> = Object.fromEntries(FIELDS.map((f) => [f.field, f.id])) as Record<Field, string>;
const LABEL: Record<Field, string> = Object.fromEntries(FIELDS.map((f) => [f.field, f.label])) as Record<Field, string>;

/** Server field paths ("contact.email", "payment.cardNumber") to the form's fields. */
const SERVER_FIELD: Record<string, Field> = {
  'contact.name': 'name',
  'contact.email': 'email',
  'shipping.line1': 'line1',
  'shipping.city': 'city',
  'shipping.postcode': 'postcode',
  'shipping.country': 'country',
  'payment.cardNumber': 'cardNumber',
  'payment.expiry': 'expiry',
  'payment.cvc': 'cvc',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Values = Record<Field, string>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = 'Enter your full name.';
  if (!v.email.trim()) e.email = 'Enter an email address.';
  else if (!EMAIL.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (!v.line1.trim()) e.line1 = 'Enter the street address.';
  if (!v.city.trim()) e.city = 'Enter the city.';
  if (!v.postcode.trim()) e.postcode = 'Enter the postcode.';
  if (!v.country) e.country = 'Choose a country.';
  const digits = v.cardNumber.replace(/[\s-]/g, '');
  if (!digits) e.cardNumber = 'Enter the card number.';
  else if (!/^\d{12,19}$/.test(digits)) e.cardNumber = 'A card number has 12 to 19 digits.';
  if (!v.expiry.trim()) e.expiry = 'Enter the expiry date.';
  else if (!/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/.test(v.expiry.trim())) e.expiry = 'Write the expiry as MM/YY.';
  if (!v.cvc.trim()) e.cvc = 'Enter the security code.';
  else if (!/^\d{3,4}$/.test(v.cvc.trim())) e.cvc = 'The security code is 3 or 4 digits.';
  return e;
}

/** Groups card digits in fours as the user types ("4242 4242 ..."). */
const groupCard = (value: string) =>
  value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

export const LAST_ORDER_KEY = 'orderly.lastOrder';

/** /checkout: contact, delivery and a test-card payment. Posts to /api/store/checkout. */
export function CheckoutPage() {
  useTitle('Checkout');
  const cart = useCart();
  const navigate = useNavigate();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Values>({
    name: '', email: '', line1: '', city: '', postcode: '', country: 'US', cardNumber: '', expiry: '', cvc: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (cart.lines.length === 0 && !done) return <Navigate to="/cart" replace />;

  const set = (field: Field, value: string) => setValues((previous) => ({ ...previous, [field]: value }));
  const showSummary = (found: Errors, message: string | null) => {
    setErrors(found);
    setFormError(message);
    window.requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      showSummary(found, null);
      return;
    }
    setBusy(true);
    setErrors({});
    setFormError(null);
    try {
      const result = await api.checkout({
        items: cart.lines.map((line) => ({ sku: line.sku, quantity: line.quantity })),
        contact: { name: values.name.trim(), email: values.email.trim() },
        shipping: {
          line1: values.line1.trim(),
          city: values.city.trim(),
          postcode: values.postcode.trim(),
          country: values.country,
        },
        payment: { cardNumber: values.cardNumber, expiry: values.expiry.trim(), cvc: values.cvc.trim() },
      });
      try {
        window.sessionStorage.setItem(
          LAST_ORDER_KEY,
          JSON.stringify({ ...result, email: values.email.trim(), lines: cart.lines }),
        );
      } catch {
        // The confirmation page then shows the order number only.
      }
      setDone(true);
      cart.clear();
      navigate(`/order-confirmed/${result.orderNumber}`, { replace: true });
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiError) {
        const fromServer: Errors = {};
        const stock: string[] = [];
        for (const [path, message] of Object.entries(caught.fields)) {
          const field = SERVER_FIELD[path];
          if (field) fromServer[field] = message;
          else if (path.startsWith('items.')) stock.push(message);
        }
        if (caught.code === 'card_declined') {
          showSummary({ cardNumber: 'The card was declined.' }, 'Your card was declined. Use the test card 4242 4242 4242 4242.');
          return;
        }
        if (stock.length > 0) {
          showSummary(fromServer, `${stock.join(' ')} Change the quantity in your cart.`);
          return;
        }
        if (Object.keys(fromServer).length > 0) {
          showSummary(fromServer, null);
          return;
        }
      }
      showSummary({}, errorMessage(caught));
    }
  };

  const errorFields = FIELDS.map((f) => f.field).filter((field) => errors[field]);
  const showErrors = errorFields.length > 0 || formError !== null;
  const describedBy = (field: Field, hint?: string) =>
    [errors[field] ? `${ID[field]}-error` : null, hint ?? null].filter(Boolean).join(' ') || undefined;

  const input = (field: Field, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field">
      <label htmlFor={ID[field]}>{LABEL[field]}</label>
      <input
        id={ID[field]}
        name={field}
        type="text"
        value={values[field]}
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={describedBy(field, hint)}
        onChange={(event) => set(field, event.target.value)}
        {...props}
      />
      <FieldError id={`${ID[field]}-error`} message={errors[field]} />
    </div>
  );

  return (
    <div className="store-page">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={(event) => void onSubmit(event)} noValidate>
          {showErrors ? (
            <div
              ref={summaryRef}
              className="notice notice-error error-summary"
              role="alert"
              aria-labelledby="checkout-summary-title"
              tabIndex={-1}
            >
              <h2 id="checkout-summary-title">
                {formError ?? (errorFields.length === 1 ? 'There is 1 problem' : `There are ${errorFields.length} problems`)}
              </h2>
              {errorFields.length > 0 ? (
                <ul>
                  {errorFields.map((field) => (
                    <li key={field}>
                      <a
                        href={`#${ID[field]}`}
                        onClick={(event) => {
                          event.preventDefault();
                          document.getElementById(ID[field])?.focus();
                        }}
                      >
                        {errors[field]}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <fieldset className="checkout-step">
            <legend>Contact</legend>
            <div className="form-grid">
              {input('name', { autoComplete: 'name' })}
              {input('email', { type: 'email', autoComplete: 'email' })}
            </div>
          </fieldset>

          <fieldset className="checkout-step">
            <legend>Delivery address</legend>
            {input('line1', { autoComplete: 'address-line1' })}
            <div className="form-grid form-grid-3">
              {input('city', { autoComplete: 'address-level2' })}
              {input('postcode', { autoComplete: 'postal-code' })}
              <div className="field">
                <label htmlFor={ID.country}>{LABEL.country}</label>
                <select
                  id={ID.country}
                  name="country"
                  value={values.country}
                  autoComplete="country"
                  aria-invalid={errors.country ? true : undefined}
                  aria-describedby={describedBy('country')}
                  onChange={(event) => set('country', event.target.value)}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
                <FieldError id={`${ID.country}-error`} message={errors.country} />
              </div>
            </div>
          </fieldset>

          <fieldset className="checkout-step">
            <legend>Payment</legend>
            <p className="test-cards" id="test-cards">
              <Shield size={18} />
              <span>
                Test cards only. <code>4242 4242 4242 4242</code> is accepted, <code>4000 0000 0000 0002</code> is
                declined. Any future expiry and any 3 digits work. No real card is ever charged.
              </span>
            </p>
            {input(
              'cardNumber',
              {
                inputMode: 'numeric',
                autoComplete: 'off',
                placeholder: '4242 4242 4242 4242',
                onChange: (event) => set('cardNumber', groupCard(event.target.value)),
              },
              'test-cards',
            )}
            <div className="form-grid">
              {input('expiry', { inputMode: 'numeric', autoComplete: 'off', placeholder: 'MM/YY', maxLength: 7 })}
              {input('cvc', { inputMode: 'numeric', autoComplete: 'off', maxLength: 4 })}
            </div>
          </fieldset>

          <button type="submit" className="button button-primary button-large button-wide" disabled={busy}>
            {busy ? 'Paying...' : `Pay ${formatMoney(cart.subtotal)}`}
          </button>
        </form>

        <aside className="summary" aria-labelledby="checkout-items-title">
          <h2 id="checkout-items-title">Your order</h2>
          <ul className="summary-items">
            {cart.lines.map((line) => (
              <li key={line.sku}>
                <img src={line.image} alt="" width={48} height={48} />
                <span className="summary-item-name">
                  {line.name}
                  <span className="summary-item-qty">Qty {line.quantity}</span>
                </span>
                <span className="summary-item-total">{formatMoney(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="summary-lines">
            <div>
              <dt>Subtotal ({itemsLabel(cart.count)})</dt>
              <dd>{formatMoney(cart.subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>Free</dd>
            </div>
            <div className="summary-total">
              <dt>Total</dt>
              <dd data-testid="checkout-total">{formatMoney(cart.subtotal)}</dd>
            </div>
          </dl>
          <Link to="/cart" className="summary-continue">
            Edit cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
