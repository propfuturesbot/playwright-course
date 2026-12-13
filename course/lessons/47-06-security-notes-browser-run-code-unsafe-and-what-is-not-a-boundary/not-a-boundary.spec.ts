import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { startMcp } from '../_shared/mcp-client';

const orderly = 'http://localhost:4100';

test('the unsafe tool is on by default', async ({}, info) => {
  const mcp = await startMcp([], info.outputPath('mcp'));
  const tools = await mcp.listTools();
  const unsafe = tools.find(
    (tool) => tool.name === 'browser_run_code_unsafe',
  );
  console.log(unsafe?.description);
  expect(unsafe?.description).toContain('RCE-equivalent');

  // So the team's agent settings deny it by name.
  const settings = JSON.parse(fs.readFileSync(
    path.join(__dirname, 'team-settings.json'), 'utf8'));
  expect(settings.permissions.deny).toContain(
    'mcp__playwright__browser_run_code_unsafe',
  );
  mcp.close();
});

test('allowed origins: Orderly only', async ({}, info) => {
  const mcp = await startMcp(
    [`--allowed-origins=${orderly}`],
    info.outputPath('mcp'),
  );
  const ours = await mcp.call('browser_navigate', {
    url: `${orderly}/login`,
  });
  const other = await mcp.call('browser_navigate', {
    url: 'https://example.com/',
  });
  console.log(other.text.split('\n')[1]);
  expect(ours.isError).toBe(false);
  expect(other.text).toContain('ERR_BLOCKED_BY_CLIENT');

  // The help text says what this option is not.
  const cli = require.resolve('@playwright/test/cli');
  const help = execFileSync(
    process.execPath, [cli, 'mcp', '--help']).toString();
  const warning = help.match(/\*does not\* serve as a\s+security/g);
  console.log(`"does not serve as a security boundary": ` +
    `${warning?.length} times in --help`);
  expect(warning).toHaveLength(2);
  mcp.close();
});

test('secrets: the agent sees a name', async ({}, info) => {
  // Orderly's public demo password, in a dotenv file.
  const secrets = info.outputPath('secrets.env');
  fs.writeFileSync(secrets, 'ORDERLY_PASSWORD=orderly123\n');
  const mcp = await startMcp(
    [`--secrets=${secrets}`],
    info.outputPath('mcp'),
  );
  await mcp.call('browser_navigate', { url: `${orderly}/login` });
  const { text } = await mcp.call('browser_snapshot');
  const ref = text.match(/textbox "Password" \[ref=(e\d+)\]/)![1];
  const typed = await mcp.call('browser_type', {
    target: ref,
    text: 'ORDERLY_PASSWORD',
  });
  const read = await mcp.call('browser_evaluate', {
    function: '() => document.querySelector("[type=password]")'
      + '.value',
  });
  console.log(typed.text.split('\n')[2]);
  console.log(read.text.split('\n')[1]);
  expect(read.text).toContain('<secret>ORDERLY_PASSWORD</secret>');
  expect(read.text).not.toContain('orderly123');
  mcp.close();
});
