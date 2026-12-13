// Read once, checked at start-up: a bad value stops the run
// before any browser opens, with one clear message.
export function orderlyUrl(): string {
  const url = process.env.ORDERLY_URL ?? 'http://localhost:4100';
  if (!URL.canParse(url)) {
    throw new Error(`ORDERLY_URL is not a URL: "${url}"`);
  }
  return url;
}
