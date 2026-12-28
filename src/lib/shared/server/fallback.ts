// With the database down, pages still open and let people practise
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
