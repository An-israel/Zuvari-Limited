/** Exponential backoff with jitter (items 12 and 13). Pure helpers so they can be unit tested. */
export function backoffDelay(attempt: number, baseMs = 500, capMs = 30_000, random = Math.random): number {
  const exp = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.round(exp / 2 + random() * (exp / 2));
}

export function isRetryableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
