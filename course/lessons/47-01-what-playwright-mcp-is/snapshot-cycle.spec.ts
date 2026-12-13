import { test, expect } from '@playwright/test';
import { startMcp } from '../_shared/mcp-client';

// What an agent does through Playwright MCP, as plain calls:
// navigate, snapshot, interact by ref, snapshot again.
test('the four-step cycle on Orderly sign-in', async ({}, info) => {
  test.setTimeout(60_000);
  const mcp = await startMcp([], info.outputPath('mcp'));

  const tools = await mcp.listTools();
  console.log(`${tools.length} tools:`);
  console.log(tools.map((tool) => tool.name).join(', '));

  // 1. Navigate.
  await mcp.call('browser_navigate', {
    url: 'http://localhost:4100/login',
  });

  // 2. Snapshot: the page as a tree of roles, names and refs.
  const before = await mcp.call('browser_snapshot');
  const form = before.text
    .split('\n')
    .filter((line) => /heading "Sign in"|textbox|button "Sign/
      .test(line));
  console.log(form.join('\n'));
  const ref = (name: string) =>
    before.text.match(new RegExp(`${name}" \\[ref=(e\\d+)\\]`))![1];

  // 3. Interact by ref, not by pixel position.
  const typed = await mcp.call('browser_type', {
    target: ref('textbox "Email'),
    text: 'admin@orderly.test',
  });
  await mcp.call('browser_type', {
    target: ref('textbox "Password'),
    text: 'orderly123',
  });
  // The server answers with the Playwright code it ran.
  const code = typed.text.split('\n');
  console.log(code.find((line) => line.includes('fill')));

  // 4. Snapshot again: the button is no longer disabled.
  const after = await mcp.call('browser_snapshot');
  const button = after.text
    .split('\n')
    .find((line) => line.includes('button "Sign in"'));
  console.log('after typing:', button?.trim());

  expect(before.text).toContain('button "Sign in" [disabled]');
  expect(button).not.toContain('[disabled]');
  mcp.close();
});
