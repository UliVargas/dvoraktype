/**
 * Runs `work`; if it fails, logs the error and returns `fallback`.
 *
 * Page loads use it for database reads: with the database down, the site still
 * opens and lets people practise instead of answering an error page.
 */
export async function withFallback<T>(
  work: () => Promise<T>,
  fallback: T,
  what: string,
  log: (message: string, error: unknown) => void = console.error,
): Promise<T> {
  try {
    // Called inside the try so a synchronous throw is caught too
    return await work();
  } catch (error) {
    log(`${what} failed, using a fallback`, error);
    return fallback;
  }
}
