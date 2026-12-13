import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// The agent's policy: which tools exist, and who decides.
const read = (name: string) =>
  fs.readFileSync(path.join(__dirname, name), 'utf8');
const { mcpServers } = JSON.parse(read('mcp.json'));
const { permissions } = JSON.parse(read('settings.json'));

test('GitHub: an allowlist with no merge and no close', () => {
  const tools: string[] =
    mcpServers.github.headers['X-MCP-Tools'].split(',');
  console.log(`GitHub tools: ${tools.length}`);

  expect(tools).toContain('create_pull_request');
  for (const tool of ['merge_pull_request', 'issue_write']) {
    expect(tools).not.toContain(tool);
  }
});

test('people keep merging, main and the secrets', () => {
  console.log(`denied: ${permissions.deny.join(' | ')}`);

  expect(permissions.deny).toEqual(
    expect.arrayContaining([
      'mcp__github__merge_pull_request',
      'Bash(gh pr merge:*)',
      'Bash(git push origin main:*)',
      'Bash(gh secret:*)',
    ]),
  );
});

test('pushes, pull requests and Jira ask a person', () => {
  console.log(`asks first: ${permissions.ask.join(' | ')}`);

  expect(permissions.ask).toEqual([
    'mcp__github__push_files',
    'mcp__github__create_pull_request',
    'mcp__atlassian',
  ]);
});

test('no token in either file', () => {
  const files = read('mcp.json') + read('settings.json');

  expect(files).toContain('${GITHUB_PAT}');
  expect(files).not.toMatch(/gh[pousr]_|github_pat_/);
});
