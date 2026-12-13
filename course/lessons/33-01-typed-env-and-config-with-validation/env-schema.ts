// The one place that knows which variables a run needs.
export type Env = {
  baseURL: string;
  apiToken: string;
  envName: 'local' | 'staging';
};

type Source = Record<string, string | undefined>;

const isEnvName = (value: string): value is Env['envName'] =>
  value === 'local' || value === 'staging';

// Checks every variable once and names each one that is wrong.
export function loadEnv(source: Source): Env {
  const problems: string[] = [];
  const baseURL = source.ORDERLY_BASE_URL ?? '';
  const apiToken = source.ORDERLY_API_TOKEN ?? '';
  const envName = source.ORDERLY_ENV ?? 'local';

  if (!URL.canParse(baseURL)) {
    problems.push('ORDERLY_BASE_URL must be a URL');
  }
  if (apiToken === '') {
    problems.push('ORDERLY_API_TOKEN is missing');
  }
  if (!isEnvName(envName)) {
    problems.push('ORDERLY_ENV must be local or staging');
  }
  if (problems.length === 0 && isEnvName(envName)) {
    return { baseURL, apiToken, envName };
  }
  // Names only: a secret's value is never printed.
  throw new Error(`Bad environment: ${problems.join('; ')}`);
}
