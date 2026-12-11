import { Link } from 'react-router';
import { ArrowRight, Bag, Minus, Plus, Trash } from '../../components/Icons';
import { formatMoney } from '../../lib/format';
import { useTitle } from '../../lib/hooks';
import { MAX_QUANTITY, itemsLabel, useCart } from '../../store/cart';

/** /cart: the lines in localStorage `orderly.cart`, with quantity steppers, Remove and the order summary. */
export function CartPage() {
  useTitle('Cart');
  const cart = useCart();

  if (cart.lines.length === 0) {
    return (
      <div className="store-page cart-empty">
        <h1>Cart</h1>
        <div className="empty-panel">
          <Bag size={36} />
          <p>Your cart is empty.</p>
          <Link to="/shop" className="button button-primary">
            Browse the shop <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="store-page">
      <h1>Cart</h1>
      <p className="shop-lede">{itemsLabel(cart.count)} in your cart.</p>
      <div className="cart-layout">
        <table className="cart-table">
          <caption className="visually-hidden">Items in your cart</caption>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col" className="numeric">
                Price
              </th>
              <th scope="col">Quantity</th>
              <th scope="col" className="numeric">
                Total
              </th>
              <th scope="col">
                <span className="visually-hidden">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {cart.lines.map((line) => (
              <tr key={line.sku}>
                <th scope="row">
                  <span className="cart-product">
                    <img src={line.image} alt="" width={64} height={64} />
                    <Link to={`/shop/${line.sku}`}>{line.name}</Link>
                  </span>
                </th>
                <td className="numeric">{formatMoney(line.price)}</td>
                <td>
                  <div className="stepper">
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`One less ${line.name}`}
                      disabled={line.quantity <= 1}
                      onClick={() => cart.setQuantity(line.sku, line.quantity - 1)}
                    >
                      <Minus />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_QUANTITY}
                      aria-label={`Quantity of ${line.name}`}
                      value={line.quantity}
                      onChange={(event) => {
                        const n = Number(event.target.value);
                        if (Number.isFinite(n) && n >= 1) cart.setQuantity(line.sku, n);
                      }}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`One more ${line.name}`}
                      disabled={line.quantity >= MAX_QUANTITY}
                      onClick={() => cart.setQuantity(line.sku, line.quantity + 1)}
                    >
                      <Plus />
                    </button>
                  </div>
                </td>
                <td className="numeric">{formatMoney(line.price * line.quantity)}</td>
                <td className="cart-remove">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove ${line.name}`}
                    onClick={() => cart.remove(line.sku)}
                  >
                    <Trash size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Order summary</h2>
          <dl className="summary-lines">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(cart.subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>Free</dd>
            </div>
            <div className="summary-total">
              <dt>Total</dt>
              <dd data-testid="cart-total">{formatMoney(cart.subtotal)}</dd>
            </div>
          </dl>
          <Link to="/checkout" className="button button-primary button-large button-wide">
            Go to checkout <ArrowRight size={18} />
          </Link>
          <Link to="/shop" className="summary-continue">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
