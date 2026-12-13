import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// The project MCP file is narrow before anyone signs in:
// checked here, so a wider copy never slips into the repo.
const file = path.join(__dirname, 'mcp.json');
const { mcpServers } = JSON.parse(fs.readFileSync(file, 'utf8'));

test('GitHub: three toolsets, read only', () => {
  const headers = mcpServers.github.headers;

  expect(headers['X-MCP-Toolsets'].split(',')).toEqual([
    'repos',
    'issues',
    'pull_requests',
  ]);
  expect(headers['X-MCP-Readonly']).toBe('true');
});

test('the token is named, never written in the file', () => {
  const auth = mcpServers.github.headers.Authorization;

  expect(auth).toBe('Bearer ${GITHUB_PAT}');
  expect(fs.readFileSync(file, 'utf8')).not.toMatch(/gh[pousr]_/);
});

test('Atlassian signs in with OAuth: no key at all', () => {
  expect(mcpServers.atlassian).toEqual({
    type: 'http',
    url: 'https://mcp.atlassian.com/v2/mcp',
  });
});
