import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import type { Order, OrderInput, OrderStatus, Priority, Product } from '../api/types';
import { Combobox } from '../components/Combobox';
import type { ComboOption } from '../components/Combobox';
import { Badge, FieldError, LoadError } from '../components/Controls';
import { DatePicker } from '../components/DatePicker';
import { Minus, Plus } from '../components/Icons';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../components/Toasts';
import { capitalize, dueLabel, formatDate, formatMoney } from '../lib/format';
import { useDebounced, useLoad, useNow, useTitle } from '../lib/hooks';

interface LineState {
  /** Stable key for React; counts up from 1. */
  key: number;
  productId: string;
  quantity: number;
}

interface FormState {
  customerId: string;
  customerName: string;
  lines: LineState[];
  nextKey: number;
  dueDate: string;
  shipAfter: string;
  priority: Priority;
  giftWrap: boolean;
  discountPercent: number;
  note: string;
}

const NEW_ORDER: FormState = {
  customerId: '',
  customerName: '',
  lines: [{ key: 1, productId: '', quantity: 1 }],
  nextKey: 2,
  dueDate: '',
  shipAfter: '',
  priority: 'normal',
  giftWrap: false,
  discountPercent: 0,
  note: '',
};

function fromOrder(order: Order): FormState {
  return {
    customerId: order.customerId,
    customerName: order.customerName,
    lines: order.lines.map((line, index) => ({ key: index + 1, productId: line.productId, quantity: line.quantity })),
    nextKey: order.lines.length + 1,
    dueDate: order.dueDate ?? '',
    shipAfter: order.shipAfter ?? '',
    priority: order.priority,
    giftWrap: order.giftWrap,
    discountPercent: order.discountPercent,
    note: order.note,
  };
}

const PRIORITIES: Array<{ value: Priority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
];

type Errors = Record<string, string>;

function validate(state: FormState): Errors {
  const errors: Errors = {};
  if (state.customerId === '') errors.customerId = 'Choose a customer.';
  if (state.lines.length === 0) errors.lines = 'Add at least one line.';
  state.lines.forEach((line, index) => {
    if (line.productId === '') errors[`lines.${index}.productId`] = `Choose a product for line ${index + 1}.`;
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 999) {
      errors[`lines.${index}.quantity`] = 'Quantity must be a whole number from 1 to 999.';
    }
  });
  return errors;
}

/**
 * The error summary's entries: one link per field with an error, named by the field (not by the
 * message, which already shows next to the field). Each link moves focus to its field.
 */
function summaryItems(errors: Errors, state: FormState): Array<{ target: string; label: string }> {
  const items: Array<{ target: string; label: string }> = [];
  if (errors.customerId) items.push({ target: 'order-customer', label: 'Customer' });
  if (errors.lines) items.push({ target: 'order-add-line', label: 'Line items' });
  state.lines.forEach((line, index) => {
    if (errors[`lines.${index}.productId`]) items.push({ target: `line-${line.key}-product`, label: `Product on line ${index + 1}` });
    if (errors[`lines.${index}.quantity`]) items.push({ target: `line-${line.key}-quantity`, label: `Quantity on line ${index + 1}` });
  });
  if (errors.dueDate) items.push({ target: 'order-due-date', label: 'Due date' });
  if (errors.shipAfter) items.push({ target: 'order-ship-after', label: 'Ship after' });
  if (errors.note) items.push({ target: 'order-note', label: 'Note' });
  return items;
}

function OrderForm({ order, onSaved }: { order: Order | null; onSaved: (order: Order) => void }) {
  const toast = useToast();
  const [state, setState] = useState<FormState>(() => (order ? fromOrder(order) : NEW_ORDER));
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const products = useLoad('products', () => api.products());
  const productList = products.data ?? [];
  const productById = new Map(productList.map((product) => [product.id, product]));

  // Customer autocomplete: type to search, results arrive from the server.
  const [customerQuery, setCustomerQuery] = useState('');
  const debouncedQuery = useDebounced(customerQuery, 250);
  const matches = useLoad(`customer-search:${debouncedQuery}`, () =>
    api.customers({ q: debouncedQuery, page: 1, pageSize: 10, sort: 'name', order: 'asc' }),
  );
  const customerOptions: ComboOption[] = (matches.data?.items ?? []).map((customer) => ({
    value: customer.id,
    label: customer.name,
  }));

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setState((previous) => ({ ...previous, [key]: value }));
  const setLine = (key: number, changes: Partial<LineState>) =>
    setState((previous) => ({
      ...previous,
      lines: previous.lines.map((line) => (line.key === key ? { ...line, ...changes } : line)),
    }));
  const clampQuantity = (value: number) => Math.min(999, Math.max(1, Math.round(value)));

  const subtotal = state.lines.reduce(
    (sum, line) => sum + (productById.get(line.productId)?.price ?? 0) * (Number.isFinite(line.quantity) ? line.quantity : 0),
    0,
  );
  // Same rounding as the server, which has the final word on totals.
  const total = Math.round((subtotal * (100 - state.discountPercent)) / 100);
  const discount = subtotal - total;

  const toInput = (): OrderInput => ({
    customerId: state.customerId,
    lines: state.lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
    dueDate: state.dueDate || null,
    shipAfter: state.shipAfter || null,
    priority: state.priority,
    giftWrap: state.giftWrap,
    discountPercent: state.discountPercent,
    note: state.note,
  });

  const summaryRef = useRef<HTMLDivElement>(null);
  const [showSummary, setShowSummary] = useState(false);
  const focusSummary = () => {
    setShowSummary(true);
    window.requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const check = (): boolean => {
    setFormError(null);
    const found = validate(state);
    setErrors(found);
    const ok = Object.keys(found).length === 0;
    if (ok) setShowSummary(false);
    else focusSummary();
    return ok;
  };

  const save = async (place: boolean) => {
    setBusy(true);
    try {
      let saved: Order;
      if (order) {
        saved = await api.updateOrder(order.id, toInput());
        if (place) saved = await api.setOrderStatus(order.id, 'placed');
      } else {
        saved = await api.createOrder({ ...toInput(), status: place ? 'placed' : 'draft' });
      }
      // The toast disappears after 4 seconds (the default duration).
      toast.success(place ? `Order ${saved.number} placed` : `Draft ${saved.number} saved`);
      setBusy(false);
      setConfirming(false);
      onSaved(saved);
      return;
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiError && caught.status === 422 && Object.keys(caught.fields).length > 0) {
        setErrors(caught.fields);
        setFormError('The server did not accept the order. Check the marked fields.');
        focusSummary();
      } else {
        setFormError(errorMessage(caught));
      }
    } finally {
      setConfirming(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (check()) setConfirming(true);
  };

  return (
    <>
      <form className="form" onSubmit={onSubmit} noValidate aria-label="Order">
        {showSummary && summaryItems(errors, state).length > 0 ? (
          <div
            ref={summaryRef}
            className="notice notice-error error-summary"
            role="group"
            aria-labelledby="order-summary-title"
            tabIndex={-1}
          >
            <h2 id="order-summary-title">
              {summaryItems(errors, state).length === 1
                ? 'Fix 1 field before you go on'
                : `Fix ${summaryItems(errors, state).length} fields before you go on`}
            </h2>
            <ul>
              {summaryItems(errors, state).map((item) => (
                <li key={item.target}>
                  <a
                    href={`#${item.target}`}
                    onClick={(event) => {
                      event.preventDefault();
                      document.getElementById(item.target)?.focus();
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {formError ? (
          <p className="notice notice-error" role="alert">
            {formError}
          </p>
        ) : null}

        <Combobox
          id="order-customer"
          label="Customer"
          value={state.customerId}
          valueLabel={state.customerName}
          options={customerOptions}
          loading={matches.loading}
          placeholder="Type to search customers"
          required
          error={errors.customerId}
          onQueryChange={setCustomerQuery}
          onChange={(value, option) => setState((previous) => ({ ...previous, customerId: value, customerName: option.label }))}
        />

        <fieldset className="fieldset">
          <legend>Line items</legend>
          {products.error ? (
            <LoadError message={`Products failed to load: ${errorMessage(products.error)}`} onRetry={products.reload} />
          ) : null}
          {errors.lines ? (
            <p className="field-error" role="alert">
              {errors.lines}
            </p>
          ) : null}
          {state.lines.map((line, index) => {
            const number = index + 1;
            const product = productById.get(line.productId);
            const productError = errors[`lines.${index}.productId`];
            const quantityError = errors[`lines.${index}.quantity`];
            const options = productList.filter((item: Product) => item.active || item.id === line.productId);
            return (
              <div key={line.key} className="order-line" role="group" aria-label={`Line ${number}`}>
                <div className="field">
                  <label htmlFor={`line-${line.key}-product`}>Product</label>
                  <select
                    id={`line-${line.key}-product`}
                    value={line.productId}
                    aria-invalid={productError ? true : undefined}
                    aria-describedby={productError ? `line-${line.key}-product-error` : undefined}
                    onChange={(event) => setLine(line.key, { productId: event.target.value })}
                  >
                    <option value="">Choose a product</option>
                    {options.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatMoney(item.price)})
                      </option>
                    ))}
                  </select>
                  <FieldError id={`line-${line.key}-product-error`} message={productError} />
                </div>
                <div className="field">
                  <label htmlFor={`line-${line.key}-quantity`}>Quantity</label>
                  <div className="stepper">
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Decrease"
                      disabled={line.quantity <= 1}
                      onClick={() => setLine(line.key, { quantity: clampQuantity(line.quantity - 1) })}
                    >
                      <Minus />
                    </button>
                    <input
                      id={`line-${line.key}-quantity`}
                      type="number"
                      min={1}
                      max={999}
                      step={1}
                      value={Number.isFinite(line.quantity) ? line.quantity : ''}
                      aria-invalid={quantityError ? true : undefined}
                      aria-describedby={quantityError ? `line-${line.key}-quantity-error` : undefined}
                      onChange={(event) => setLine(line.key, { quantity: event.target.valueAsNumber })}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Increase"
                      disabled={line.quantity >= 999}
                      onClick={() =>
                        setLine(line.key, { quantity: clampQuantity((Number.isFinite(line.quantity) ? line.quantity : 0) + 1) })
                      }
                    >
                      <Plus />
                    </button>
                  </div>
                  <FieldError id={`line-${line.key}-quantity-error`} message={quantityError} />
                </div>
                <div className="line-total">
                  <span className="visually-hidden">Line total: </span>
                  {formatMoney((product?.price ?? 0) * (Number.isFinite(line.quantity) ? line.quantity : 0))}
                </div>
                <button
                  type="button"
                  className="button button-small"
                  onClick={() => setState((previous) => ({ ...previous, lines: previous.lines.filter((item) => item.key !== line.key) }))}
                >
                  Remove line
                </button>
              </div>
            );
          })}
          <button
            type="button"
            id="order-add-line"
            className="button"
            onClick={() =>
              setState((previous) => ({
                ...previous,
                lines: [...previous.lines, { key: previous.nextKey, productId: '', quantity: 1 }],
                nextKey: previous.nextKey + 1,
              }))
            }
          >
            Add line
          </button>
        </fieldset>

        <div className="form-grid">
          <DatePicker id="order-due-date" label="Due date" value={state.dueDate} error={errors.dueDate} onChange={(value) => set('dueDate', value)} />
          <div className="field">
            <label htmlFor="order-ship-after">Ship after</label>
            <input
              id="order-ship-after"
              type="date"
              value={state.shipAfter}
              aria-invalid={errors.shipAfter ? true : undefined}
              aria-describedby={errors.shipAfter ? 'order-ship-after-error' : undefined}
              onChange={(event) => set('shipAfter', event.target.value)}
            />
            <FieldError id="order-ship-after-error" message={errors.shipAfter} />
          </div>
        </div>

        <fieldset className="fieldset" role="radiogroup" aria-labelledby="order-priority-legend">
          <legend id="order-priority-legend">Priority</legend>
          <div className="choice-row">
            {PRIORITIES.map((option) => (
              <label key={option.value} className="choice">
                <input
                  type="radio"
                  name="priority"
                  value={option.value}
                  checked={state.priority === option.value}
                  onChange={() => set('priority', option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="choice">
          <input type="checkbox" checked={state.giftWrap} onChange={(event) => set('giftWrap', event.target.checked)} />
          Gift wrap
        </label>

        <div className="field">
          <label htmlFor="order-discount">Discount %</label>
          <div className="slider-row">
            <input
              id="order-discount"
              type="range"
              min={0}
              max={20}
              step={1}
              value={state.discountPercent}
              aria-valuetext={`${state.discountPercent} percent`}
              onChange={(event) => set('discountPercent', event.target.valueAsNumber)}
            />
            <span className="slider-value" aria-hidden="true">
              {state.discountPercent}%
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="order-note">Note</label>
          <textarea
            id="order-note"
            rows={3}
            maxLength={500}
            value={state.note}
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={errors.note ? 'order-note-error' : undefined}
            onChange={(event) => set('note', event.target.value)}
          />
          <FieldError id="order-note-error" message={errors.note} />
        </div>

        <dl className="totals" aria-label="Order totals">
          <div>
            <dt>Subtotal</dt>
            <dd data-testid="order-subtotal">{formatMoney(subtotal)}</dd>
          </div>
          <div>
            <dt>Discount</dt>
            <dd data-testid="order-discount-amount">{formatMoney(-discount)}</dd>
          </div>
          <div className="totals-total">
            <dt>Total</dt>
            <dd data-testid="order-total">{formatMoney(total)}</dd>
          </div>
        </dl>

        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={busy}>
            Place order
          </button>
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={() => {
              if (check()) void save(false);
            }}
          >
            Save draft
          </button>
          <Link to="/orders" className="button">
            Cancel
          </Link>
        </div>
      </form>

      {confirming ? (
        <ConfirmDialog
          id="place-order-dialog"
          title="Place order?"
          message={`${state.customerName} will be charged ${formatMoney(total)}.`}
          confirmLabel="Place order"
          busy={busy}
          onConfirm={() => void save(true)}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </>
  );
}

export function OrderNewPage() {
  useTitle('New order');
  const navigate = useNavigate();
  return (
    <>
      <div className="page-header">
        <h1>New order</h1>
      </div>
      <OrderForm order={null} onSaved={(saved) => navigate(`/orders/${saved.id}`)} />
    </>
  );
}

function OrderSummary({ order, onChanged }: { order: Order; onChanged: (order: Order) => void }) {
  const toast = useToast();
  const now = useNow();
  const [busy, setBusy] = useState(false);

  const move = async (status: OrderStatus, reason?: string) => {
    setBusy(true);
    try {
      const updated = await api.setOrderStatus(order.id, status, reason);
      toast.success(`Order ${updated.number} is now ${updated.status}`);
      onChanged(updated);
    } catch (caught) {
      toast.error(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const cancelOrder = () => {
    // A native prompt() on purpose: the course handles browser dialogs here.
    const reason = window.prompt('Why are you cancelling this order?');
    if (reason === null) return;
    void move('cancelled', reason.trim());
  };

  const canCancel = order.status === 'draft' || order.status === 'placed' || order.status === 'paid';

  return (
    <>
      <div className="action-bar" role="group" aria-label="Order actions">
        {order.status === 'placed' ? (
          <button type="button" className="button button-primary" disabled={busy} onClick={() => void move('paid')}>
            Mark paid
          </button>
        ) : null}
        {order.status === 'paid' ? (
          <button type="button" className="button button-primary" disabled={busy} onClick={() => void move('shipped')}>
            Mark shipped
          </button>
        ) : null}
        {canCancel ? (
          <button type="button" className="button button-danger" disabled={busy} onClick={cancelOrder}>
            Cancel order
          </button>
        ) : null}
        <a className="button" href={api.invoiceUrl(order.id)} target="_blank" rel="noopener">
          Open invoice
        </a>
        <a className="button" href={api.invoicePdfUrl(order.id)} download={`invoice-${order.number}.pdf`}>
          Download PDF
        </a>
      </div>

      {order.status === 'draft' ? null : (
        <>
          <dl className="details">
            <div>
              <dt>Customer</dt>
              <dd>
                <Link to={`/customers/${order.customerId}`}>{order.customerName}</Link>
              </dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd>
                <Badge tone={`priority-${order.priority}`}>{capitalize(order.priority)}</Badge>
              </dd>
            </div>
            <div>
              <dt>Due date</dt>
              <dd>
                {order.dueDate ? (
                  <span title={formatDate(order.dueDate)}>{dueLabel(order.dueDate, now)}</span>
                ) : (
                  'None'
                )}
              </dd>
            </div>
            <div>
              <dt>Ship after</dt>
              <dd>{formatDate(order.shipAfter)}</dd>
            </div>
            <div>
              <dt>Gift wrap</dt>
              <dd>{order.giftWrap ? 'Yes' : 'No'}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(order.createdAt)}</dd>
            </div>
            {order.status === 'cancelled' ? (
              <div className="details-wide">
                <dt>Cancel reason</dt>
                <dd>{order.cancelReason || 'None given'}</dd>
              </div>
            ) : null}
            <div className="details-wide">
              <dt>Note</dt>
              <dd className="pre-wrap">{order.note || 'None'}</dd>
            </div>
          </dl>

          <table className="table table-compact">
            <caption>Line items</caption>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">SKU</th>
                <th scope="col" className="numeric">
                  Quantity
                </th>
                <th scope="col" className="numeric">
                  Unit price
                </th>
                <th scope="col" className="numeric">
                  Line total
                </th>
              </tr>
            </thead>
            <tbody>
              {order.lines.map((line, index) => (
                <tr key={`${line.productId}-${index}`}>
                  <th scope="row">{line.productName}</th>
                  <td>{line.sku}</td>
                  <td className="numeric">{line.quantity}</td>
                  <td className="numeric">{formatMoney(line.unitPrice)}</td>
                  <td className="numeric">{formatMoney(line.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="totals" aria-label="Order totals">
            <div>
              <dt>Subtotal</dt>
              <dd data-testid="order-subtotal">{formatMoney(order.subtotal)}</dd>
            </div>
            <div>
              <dt>Discount ({order.discountPercent}%)</dt>
              <dd data-testid="order-discount-amount">{formatMoney(order.total - order.subtotal)}</dd>
            </div>
            <div className="totals-total">
              <dt>Total</dt>
              <dd data-testid="order-total">{formatMoney(order.total)}</dd>
            </div>
          </dl>
        </>
      )}
    </>
  );
}

export function OrderDetailPage() {
  const { id = '' } = useParams();
  const loaded = useLoad(`order:${id}`, () => api.order(id));
  // A status change returns the new order; show it without another request.
  const [changed, setChanged] = useState<Order | null>(null);
  const order = changed && changed.id === id ? changed : loaded.data;
  useTitle(order ? `Order ${order.number}` : 'Order');

  if (loaded.error && !order) {
    return (
      <>
        <div className="page-header">
          <h1>Order</h1>
        </div>
        <LoadError message={`Order failed to load: ${errorMessage(loaded.error)}`} onRetry={loaded.reload} />
        <p>
          <Link to="/orders">Back to orders</Link>
        </p>
      </>
    );
  }
  if (!order || order.id !== id) {
    return (
      <>
        <div className="page-header">
          <h1>Order</h1>
        </div>
        <p className="muted">Loading order...</p>
      </>
    );
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/orders">Orders</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{order.number}</span>
      </nav>
      <div className="page-header">
        <h1>Order {order.number}</h1>
        <span className="order-status" data-testid="order-status">
          <span className="visually-hidden">Status: </span>
          <Badge tone={`status-${order.status}`}>{capitalize(order.status)}</Badge>
        </span>
      </div>
      <OrderSummary order={order} onChanged={setChanged} />
      {order.status === 'draft' ? <OrderForm key={`${order.id}:${order.version}`} order={order} onSaved={setChanged} /> : null}
    </>
  );
}
