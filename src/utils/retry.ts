/**
 * Retries an async function on 429 rate-limit errors using exponential backoff.
 * SendGrid enforces per-second and per-day limits; this prevents cascading failures.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 4,
  baseDelayMs = 500
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: unknown) {
      const code = (err as { code?: number }).code;
      if (code !== 429 || attempt >= maxAttempts - 1) throw err;
      const delay = baseDelayMs * 2 ** attempt + Math.random() * 100;
      await new Promise((r) => setTimeout(r, delay));
      attempt++;
    }
  }
}
