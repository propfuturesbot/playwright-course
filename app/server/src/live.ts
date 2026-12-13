import type { IncomingMessage, Server } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocketServer, type WebSocket } from 'ws';
import { SESSION_COOKIE, type Config } from './config.ts';
import { type Db, all } from './db.ts';
import { findAuth } from './routes/auth.ts';

// The live order feed: a WebSocket at /api/live/orders, used by the "Live orders" page.
// It needs the session cookie (or ?token=...). After the page sends {"type":"subscribe","channel":"orders"}
// the server answers {"type":"subscribed","channel":"orders"} and then sends a simulated incoming order
// every `liveIntervalMs`: {"type":"order","order":{number,customer,total,status,placedAt}}.
// The orders are made up from the workspace's customers, are never stored, and never repeat a number,
// so no two runs see the same feed: a test must control the feed to assert on it.

export const LIVE_PATH = '/api/live/orders';

let nextNumber = 9001;

function cookieValue(header: string | undefined, name: string): string | undefined {
  for (const part of (header ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

function reject(socket: Duplex, status: number, text: string): void {
  socket.end(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
}

/** Serves the feed on an HTTP server's upgrade requests. Returns the WebSocket server (for closing). */
export function attachLiveFeed(server: Server, db: Db, config: Pick<Config, 'liveIntervalMs'>): WebSocketServer {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });

  server.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname !== LIVE_PATH) return reject(socket, 404, 'Not Found');
    const token = url.searchParams.get('token') ?? cookieValue(req.headers.cookie, SESSION_COOKIE);
    const auth = token ? findAuth(db, token) : null;
    if (!auth) return reject(socket, 401, 'Unauthorized');
    wss.handleUpgrade(req, socket, head, (ws) => serve(ws, db, auth.workspaceId, config.liveIntervalMs));
  });

  return wss;
}

function serve(ws: WebSocket, db: Db, workspaceId: string, intervalMs: number): void {
  let timer: NodeJS.Timeout | undefined;
  const customers = all<{ name: string }>(db, 'SELECT name FROM customers WHERE workspace_id = ? ORDER BY id', workspaceId);
  const send = (message: unknown) => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message));
  };
  const sendOrder = () => {
    const customer = customers[Math.floor(Math.random() * customers.length)]?.name ?? 'Walk-in customer';
    send({
      type: 'order',
      order: {
        number: `ORD-${nextNumber++}`,
        customer,
        total: 1000 + Math.floor(Math.random() * 99000),
        status: 'placed',
        placedAt: new Date().toISOString(),
      },
    });
  };

  ws.on('message', (data) => {
    let message: { type?: unknown; channel?: unknown };
    try {
      message = JSON.parse((data as Buffer).toString('utf8')) as typeof message;
    } catch {
      return send({ type: 'error', message: 'Messages must be JSON.' });
    }
    if (message.type === 'subscribe' && message.channel === 'orders') {
      send({ type: 'subscribed', channel: 'orders' });
      if (!timer) timer = setInterval(sendOrder, intervalMs);
    } else if (message.type === 'unsubscribe') {
      clearInterval(timer);
      timer = undefined;
      send({ type: 'unsubscribed', channel: 'orders' });
    } else {
      send({ type: 'error', message: 'Unknown message. Send {"type":"subscribe","channel":"orders"}.' });
    }
  });
  ws.on('close', () => clearInterval(timer));
  ws.on('error', () => clearInterval(timer));
}
