import { test, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createInterface } from 'node:readline';
import path from 'node:path';

// The agent cards `init-agents --loop=claude` wrote with
// Playwright 1.58.2 and with 1.66.0, copied byte for byte.
const agents = ['planner', 'generator', 'healer'];
const card = (version: string, agent: string) =>
  fs.readFileSync(path.join(__dirname, version, '.claude',
    'agents', `playwright-test-${agent}.md`), 'utf8');
const toolsOf = (text: string) =>
  text.match(/^tools: (.+)$/m)![1].split(', ')
    .map((tool) => tool.replace('mcp__playwright-test__', ''));

test('the diff after regenerating', () => {
  for (const agent of agents) {
    const before = card('v1.58.2', agent);
    const after = card('v1.66.0', agent);
    const gone = toolsOf(before).filter(
      (tool) => !toolsOf(after).includes(tool));
    const added = toolsOf(after).filter(
      (tool) => !toolsOf(before).includes(tool));
    console.log(`${agent}: - ${gone.join(', ') || 'none'}` +
      ` + ${added.join(', ') || 'none'}`);

    const old = before.split('\n');
    after.split('\n').forEach((line, i) => {
      if (line !== old[i] && !line.startsWith('tools:')) {
        console.log(`  - ${old[i].trim()}\n  + ${line.trim()}`);
      }
    });
  }
  expect(toolsOf(card('v1.66.0', 'planner'))).not.toContain(
    'browser_run_code');
});

// Ask the test agents' own MCP server (1.66.0) for its tools.
async function serverTools(cwd: string): Promise<string[]> {
  fs.mkdirSync(cwd, { recursive: true });
  const cli = require.resolve('@playwright/test/cli');
  const server = spawn(process.execPath,
    [cli, 'run-test-mcp-server'], { cwd });
  const send = (id: number, method: string, params = {}) =>
    server.stdin.write(JSON.stringify(
      { jsonrpc: '2.0', id, method, params }) + '\n');
  const lines = createInterface({ input: server.stdout });
  send(1, 'initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'course-test', version: '1.0.0' },
  });
  send(2, 'tools/list');
  for await (const line of lines) {
    const message = JSON.parse(line);
    if (message.id !== 2) continue;
    server.kill();
    const tools: { name: string }[] = message.result.tools;
    return tools.map((tool) => tool.name);
  }
  throw new Error('no tools/list answer');
}

test('an old card names a tool that is gone', async ({}, info) => {
  const tools = await serverTools(info.outputPath('server'));
  console.log(`1.66.0 test server: ${tools.length} tools`);
  for (const version of ['v1.58.2', 'v1.66.0']) {
    const missing = toolsOf(card(version, 'planner')).filter(
      (tool) => tool.startsWith('browser_')
        && !tools.includes(tool));
    console.log(`${version} planner asks for missing: ` +
      `${missing.join(', ') || 'none'}`);
  }
  expect(tools).not.toContain('browser_run_code');
  expect(tools).toContain('browser_run_code_unsafe');
});
