// A local stand-in for a Slack incoming webhook (40.5 has no Slack workspace): it answers like Slack does
// (HTTP 200, body "ok") and appends each request it receives to the log file given as the first argument.
import fs from 'node:fs';
import http from 'node:http';

const [log, port = '4798'] = process.argv.slice(2);
fs.writeFileSync(log, '');
http
  .createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      fs.appendFileSync(log, `${req.method} ${req.url} ${req.headers['content-type']}\n${body}\n`);
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok');
    });
  })
  .listen(Number(port), '127.0.0.1', () => console.log(`Slack stand-in listening on http://127.0.0.1:${port}`));
