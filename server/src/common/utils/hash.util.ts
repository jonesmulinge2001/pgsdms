/* eslint-disable prettier/prettier */
import { createHmac } from 'crypto';

/**
 * Produces a deterministic HMAC-SHA256 hash for a record snapshot, so any
 * later mutation of a "signed" row (application decision, report approval,
 * claim approval) is detectable — the audit trail requirement in the PGDMS
 * proposal ("each completed record is hashed").
 */
export function hashRecord(
  secret: string,
  payload: Record<string, unknown>,
): string {
  const normalized = JSON.stringify(sortKeys(payload));
  return createHmac('sha256', secret).update(normalized).digest('hex');
}

function sortKeys(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.keys(obj)
    .sort()
    .reduce(
      (acc, key) => {
        acc[key] = obj[key];
        return acc;
      },
      {} as Record<string, unknown>,
    );
}
