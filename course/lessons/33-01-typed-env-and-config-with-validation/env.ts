import { loadEnv } from './env-schema';

// Read once, at start-up. Everything else imports `env`.
export const env = loadEnv(process.env);
