// The three Jira Cloud REST v3 calls the reporter needs.
// Auth: Basic with "email:api_token", base64 (no passwords).
const env = process.env;

function headers(): Record<string, string> {
  const pair = `${env.JIRA_EMAIL}:${env.JIRA_API_TOKEN}`;
  const basic = Buffer.from(pair).toString('base64');
  return {
    'Authorization': `Basic ${basic}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
}

async function call(path: string, init: RequestInit = {}) {
  const response = await fetch(`${env.JIRA_BASE_URL}${path}`, {
    ...init,
    headers: headers(),
  });
  if (!response.ok) {
    throw new Error(`Jira ${path}: HTTP ${response.status}`);
  }
  return response.json();
}

// Jira descriptions and comments are ADF documents.
export function adf(lines: string[]) {
  return {
    type: 'doc',
    version: 1,
    content: lines.map((text) => ({
      type: 'paragraph',
      content: [{ type: 'text', text }],
    })),
  };
}

// The open bug that carries this label, if there is one.
export async function findOpenBug(label: string) {
  const jql = `project = ${env.JIRA_PROJECT} AND labels = ` +
    `"${label}" AND statusCategory != Done`;
  const query = new URLSearchParams({
    jql,
    fields: 'summary',
    maxResults: '1',
  });
  const found = await call(`/rest/api/3/search/jql?${query}`);
  return found.issues[0]?.key as string | undefined;
}

export async function createBug(
  summary: string,
  label: string,
  lines: string[],
): Promise<string> {
  const created = await call('/rest/api/3/issue', {
    method: 'POST',
    body: JSON.stringify({
      fields: {
        project: { key: env.JIRA_PROJECT },
        issuetype: { name: 'Bug' },
        summary,
        labels: ['playwright', label],
        description: adf(lines),
      },
    }),
  });
  return created.key;
}

export async function addComment(key: string, lines: string[]) {
  await call(`/rest/api/3/issue/${key}/comment`, {
    method: 'POST',
    body: JSON.stringify({ body: adf(lines) }),
  });
}
