import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createInterface } from 'node:readline';

export type ToolResult = {
  content: { type: string; text: string }[];
  isError?: boolean;
};
export type Tool = { name: string; description: string };

// A tiny MCP client: JSON-RPC messages, one per line, over the
// server's stdin and stdout. Real agents do the same.
export async function startMcp(args: string[], cwd: string) {
  fs.mkdirSync(cwd, { recursive: true });
  const cli = require.resolve('@playwright/test/cli');
  // Headless, in-memory profile, the bundled Chromium.
  const flags = ['--headless', '--isolated', '--browser=chromium'];
  const server = spawn(
    process.execPath,
    [cli, 'mcp', ...flags, ...args],
    { cwd },
  );
  const waiting = new Map<number, (reply: unknown) => void>();
  createInterface({ input: server.stdout }).on('line', (line) => {
    const message = JSON.parse(line);
    waiting.get(message.id)?.(message);
  });
  let nextId = 0;
  const send = (method: string, params: object) =>
    new Promise<{ result: never; error?: { message: string } }>(
      (resolve) => {
        const id = ++nextId;
        waiting.set(id, resolve as (reply: unknown) => void);
        const message = { jsonrpc: '2.0', id, method, params };
        server.stdin.write(JSON.stringify(message) + '\n');
      },
    );

  await send('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'course-test', version: '1.0.0' },
  });
  server.stdin.write(
    '{"jsonrpc":"2.0","method":"notifications/initialized"}\n',
  );

  return {
    async listTools(): Promise<Tool[]> {
      const reply = await send('tools/list', {});
      return (reply.result as { tools: Tool[] }).tools;
    },
    async call(name: string, args: object = {}) {
      const reply = await send('tools/call', {
        name,
        arguments: args,
      });
      const result = reply.result as ToolResult;
      return {
        text: result.content.map((part) => part.text).join('\n'),
        isError: !!result.isError,
      };
    },
    close: () => server.kill(),
  };
}
