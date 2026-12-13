import type { Server } from 'node:http';
import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { attachLiveFeed } from './live.ts';

const config = loadConfig();
const { app, db } = await createApp(config);

// Without HOST the server listens on the loopback addresses only (IPv4 and IPv6), so that both
// http://localhost and http://127.0.0.1 work and nothing is exposed to the network.
const hosts = config.host ? [config.host] : ['127.0.0.1', '::1'];
const servers = hosts.map((hostname, i) => {
  const server = serve({ fetch: app.fetch, port: config.port, hostname }, (info) => {
    if (i === 0) {
      const shown = config.host && config.host !== '0.0.0.0' && config.host !== '::' ? config.host : 'localhost';
      console.log(`Orderly is running at http://${shown}:${info.port}`);
      console.log(`API docs: http://${shown}:${info.port}/api/docs`);
      console.log(`Test API and switches: ${config.testApi ? 'on' : 'off'}`);
    }
  });
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (i > 0) return; // IPv6 loopback is optional
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${config.port} is already in use. Stop the other process or set PORT to another port.`);
    } else {
      console.error(`Could not start the server: ${err.message}`);
    }
    process.exit(1);
  });
  return server;
});
// The live order feed (WebSocket) shares the port with the HTTP server.
const feeds = servers.map((server) => attachLiveFeed(server as Server, db, config));

let stopping = false;
function stop(): void {
  if (stopping) return;
  stopping = true;
  for (const feed of feeds) {
    for (const client of feed.clients) client.terminate();
    feed.close();
  }
  let open = servers.length;
  for (const server of servers) {
    server.close(() => {
      open -= 1;
      if (open === 0) {
        db.close();
        process.exit(0);
      }
    });
  }
  // Open keep-alive connections must not keep the process alive.
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
