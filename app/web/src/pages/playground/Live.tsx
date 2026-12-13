import { useEffect, useRef, useState } from 'react';
import { formatMoney } from '../../lib/format';
import { Exercise, PlaygroundPage } from './Index';

interface LiveOrder {
  number: string;
  customer: string;
  total: number;
  status: string;
  placedAt: string;
}

type FeedState = 'Connecting...' | 'Live' | 'Paused' | 'Disconnected';

const MAX_ROWS = 50;

/**
 * Live orders: a WebSocket order feed (/api/live/orders). The page subscribes after the socket opens and
 * shows each incoming order at the top of the list. The server makes the orders up, so they are never the
 * same twice: a test controls the feed with page.routeWebSocket to assert on it.
 */
export function LivePage() {
  const socket = useRef<WebSocket | null>(null);
  const [state, setState] = useState<FeedState>('Connecting...');
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [received, setReceived] = useState(0);

  useEffect(() => {
    const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${scheme}://${window.location.host}/api/live/orders`);
    socket.current = ws;
    ws.addEventListener('open', () => ws.send(JSON.stringify({ type: 'subscribe', channel: 'orders' })));
    ws.addEventListener('message', (event) => {
      let message: { type?: string; order?: LiveOrder };
      try {
        message = JSON.parse(String(event.data)) as typeof message;
      } catch {
        return;
      }
      if (message.type === 'subscribed') setState('Live');
      if (message.type === 'unsubscribed') setState('Paused');
      const order = message.order;
      if (message.type === 'order' && order) {
        setOrders((current) => [order, ...current].slice(0, MAX_ROWS));
        setReceived((n) => n + 1);
      }
    });
    ws.addEventListener('close', () => setState('Disconnected'));
    return () => ws.close();
  }, []);

  const toggle = () => {
    const ws = socket.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify(state === 'Paused' ? { type: 'subscribe', channel: 'orders' } : { type: 'unsubscribe' }));
  };

  return (
    <PlaygroundPage
      title="Live orders"
      intro="Incoming web orders arrive over a WebSocket as they are placed. The feed is simulated: no two visits see the same orders."
    >
      <Exercise id="feed" title="Order feed">
        <div className="button-row">
          <p role="status" aria-label="Feed status" className="live-state">
            Feed: {state}
          </p>
          <button
            type="button"
            className="button button-small"
            onClick={toggle}
            disabled={state !== 'Live' && state !== 'Paused'}
          >
            {state === 'Paused' ? 'Resume feed' : 'Pause feed'}
          </button>
        </div>
        <p className="muted">
          {received === 1 ? '1 order received' : `${received} orders received`}
        </p>
        {orders.length === 0 ? <p className="empty-state">Waiting for orders...</p> : null}
        <ul className="live-feed" aria-label="Live order feed">
          {orders.map((order) => (
            <li key={order.number}>
              <strong>{order.number}</strong>
              <span>{order.customer}</span>
              <span className="numeric">{formatMoney(order.total)}</span>
            </li>
          ))}
        </ul>
      </Exercise>
    </PlaygroundPage>
  );
}
