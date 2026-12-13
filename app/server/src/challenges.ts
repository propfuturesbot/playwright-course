import { CHALLENGE_TTL_MS } from './config.ts';
import { type Db, get, run } from './db.ts';
import { hashToken, newToken } from './security.ts';

// Short-lived, single-use server state for multi-step sign-ins: the TOTP step after a correct
// password, and the random challenge a passkey must sign. Only the token's hash is stored.

export type ChallengeKind = 'totp' | 'passkey-login' | 'passkey-register';

export interface ChallengeRow {
  token_hash: string;
  kind: ChallengeKind;
  workspace_id: string | null;
  user_id: string | null;
  challenge: string | null;
  attempts: number;
  expires_at: string;
}

export function createChallenge(
  db: Db, kind: ChallengeKind, data: { workspaceId?: string; userId?: string; challenge?: string },
): string {
  const token = newToken();
  const now = Date.now();
  run(db, 'DELETE FROM challenges WHERE expires_at <= ?', new Date(now).toISOString());
  run(
    db, 'INSERT INTO challenges (token_hash, kind, workspace_id, user_id, challenge, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
    hashToken(token), kind, data.workspaceId ?? null, data.userId ?? null, data.challenge ?? null,
    new Date(now + CHALLENGE_TTL_MS).toISOString(),
  );
  return token;
}

/** The live challenge of this kind for a token, or null when it is unknown, used up or expired. */
export function findChallenge(db: Db, token: string, kind: ChallengeKind): ChallengeRow | null {
  const row = get<ChallengeRow>(db, 'SELECT * FROM challenges WHERE token_hash = ? AND kind = ?', hashToken(token), kind);
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    deleteChallenge(db, row.token_hash);
    return null;
  }
  return row;
}

export function deleteChallenge(db: Db, tokenHash: string): void {
  run(db, 'DELETE FROM challenges WHERE token_hash = ?', tokenHash);
}

/** Counts one failed attempt; returns the new count. */
export function failChallenge(db: Db, tokenHash: string): number {
  run(db, 'UPDATE challenges SET attempts = attempts + 1 WHERE token_hash = ?', tokenHash);
  return get<{ attempts: number }>(db, 'SELECT attempts FROM challenges WHERE token_hash = ?', tokenHash)?.attempts ?? 0;
}
