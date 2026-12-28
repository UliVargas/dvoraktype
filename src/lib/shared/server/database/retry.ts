// Anything else (bad SQL, a wrong password, a failing migration) fails at once

const TRANSIENT_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ECONNRESET",
  "CONNECT_TIMEOUT", // postgres-js connect timeout
  "57P03", // cannot_connect_now: the server is starting up
  "55P03", // lock_not_available: a migration timed out waiting for a table lock
]);

// drizzle wraps the driver's errors, so the code may be in a `cause`
export function dbErrorCode(error: unknown): string | undefined {
  for (let e = error, depth = 0; e && depth < 5; depth++) {
    const code = (e as { code?: unknown }).code;
    if (typeof code === "string") return code;
    e = (e as { cause?: unknown }).cause;
  }
  return undefined;
}

export function isTransientDbError(error: unknown): boolean {
  const code = dbErrorCode(error);
  return code !== undefined && TRANSIENT_CODES.has(code);
}

interface RetryOptions {
  attempts: number;
  baseMs: number;
  maxMs: number;
  sleep?: (ms: number) => Promise<void>;
  onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  { attempts, baseMs, maxMs, sleep = defaultSleep, onRetry }: RetryOptions,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= attempts || !isTransientDbError(error)) throw error;
      const delayMs = Math.min(baseMs * 2 ** (attempt - 1), maxMs);
      onRetry?.(error, attempt, delayMs);
      await sleep(delayMs);
    }
  }
}
