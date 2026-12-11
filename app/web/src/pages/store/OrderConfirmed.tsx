import { useState } from 'react';
import { Link, useParams } from 'react-router';
import type { CheckoutResult } from '../../api/types';
import { ArrowRight, Check } from '../../components/Icons';
import { formatMoney } from '../../lib/format';
import { useTitle } from '../../lib/hooks';
import type { CartLine } from '../../store/cart';
import { LAST_ORDER_KEY } from './Checkout';

type Receipt = CheckoutResult & { email: string; lines: CartLine[] };

function readReceipt(number: string): Receipt | null {
  try {
    const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
    const receipt = raw ? (JSON.parse(raw) as Receipt) : null;
    return receipt?.orderNumber === number ? receipt : null;
  } catch {
    return null;
  }
}

/**
 * /order-confirmed/:number: the receipt after a paid checkout. The details come from this tab's
 * sessionStorage (`orderly.lastOrder`); opened elsewhere it shows the order number only.
 */
export function OrderConfirmedPage() {
  const { number = '' } = useParams();
  useTitle('Order confirmed');
  const [receipt] = useState(() => readReceipt(number));

  return (
    <div className="store-page confirm">
      <div className="confirm-card">
        <span className="confirm-mark">
          <Check size={28} />
        </span>
        <h1>Order confirmed</h1>
        <p className="confirm-number">
          Order <strong>{number}</strong>
        </p>
        {receipt ? (
          <>
            <p>
              Paid {formatMoney(receipt.total)} with the test card ending {receipt.cardLast4}. Contact email:{' '}
              {receipt.email}.
            </p>
            <table className="confirm-lines">
              <caption className="visually-hidden">Items in order {number}</caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col" className="numeric">
                    Qty
                  </th>
                  <th scope="col" className="numeric">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {receipt.lines.map((line) => (
                  <tr key={line.sku}>
                    <th scope="row">{line.name}</th>
                    <td className="numeric">{line.quantity}</td>
                    <td className="numeric">{formatMoney(line.price * line.quantity)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>
                    Total paid
                  </th>
                  <td className="numeric">{formatMoney(receipt.total)}</td>
                </tr>
              </tfoot>
            </table>
          </>
        ) : (
          <p>Your payment went through. Keep the order number for any question about it.</p>
        )}
        <p className="confirm-next">
          Staff now see this order in the back office with the status Paid.
        </p>
        <div className="hero-actions">
          <Link to="/shop" className="button button-primary">
            Continue shopping <ArrowRight size={18} />
          </Link>
          <Link to="/orders" className="button">
            See it in the back office
          </Link>
        </div>
      </div>
    </div>
  );
}
