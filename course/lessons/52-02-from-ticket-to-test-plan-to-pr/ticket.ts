// The Jira story's browse link, set where the tests run, for
// example ORDERLY_TICKET_URL=https://<site>/browse/<KEY>.
export const TICKET_URL =
  process.env.ORDERLY_TICKET_URL ?? 'set ORDERLY_TICKET_URL';
